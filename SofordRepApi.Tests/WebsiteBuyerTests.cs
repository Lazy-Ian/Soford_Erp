using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;

public class WebsiteBuyerTests
{
    [Fact]
    public void LocalizedSearchTermsUseCanonicalUnitsAndWords()
    {
        foreach (var row in WebsiteBrowse.Vocabulary)
        {
            Assert.Equal(8,row.Length);
            foreach (var term in row) Assert.Equal(row[0],WebsiteBrowse.SearchQuery(term));
        }
        Assert.Equal("20mm",WebsiteBrowse.SearchQuery("20毫米"));
        Assert.Equal("20mm",WebsiteBrowse.SearchQuery("20 мм"));
    }

    [Theory]
    [InlineData("垫子")]
    [InlineData("mm")]
    public void CatalogTermsExcludeUnrelatedSubstrings(string term)
    {
        var product = WebsiteCatalogProjection.Snapshot(Draft()).Product with
        {
            Title = "Commercial material", Keywords = [], Specs = [], Translations = []
        };
        var mat = product with { Title = "20mm rubber mats" };
        var query = new QueryCollection(new Dictionary<string, Microsoft.Extensions.Primitives.StringValues> { ["q"] = term });
        Assert.Equal(mat, Assert.Single(WebsiteBrowse.Filter([product, mat], query)));
        Assert.Single(WebsiteBrowse.Filter([product with { Title = "8mmx500mmx500mm matting" }], query));
    }

    [Fact]
    public async Task SamplePolicyHasNoBulkQuantity()
    {
        using var factory = new InquiryFactory();
        var repo = factory.Services.GetRequiredService<ProductRepository>();
        var row = await repo.CreateAsync(Draft());
        await repo.SyncWebsiteAsync([row.Id],false,"Test");
        var client = factory.CreateClient();
        Task<HttpResponseMessage> Send(string intent, int qty,string unit) => client.PostAsJsonAsync("/public/inquiries",new {
            name="QA",email="qa@example.test",message="Sample policy inquiry",intent,
            lines=new[]{new InquiryLine(row.Id.ToString(),qty,unit)}
        });
        Assert.Equal(HttpStatusCode.BadRequest,(await Send("quote",1,"Piece")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,(await Send("sample",10,"Piece")).StatusCode);
        Assert.True((await Send("sample",0,"")).IsSuccessStatusCode);
        var item=Assert.Single(await factory.Services.GetRequiredService<InquiryStore>().LatestAsync(5));
        Assert.Equal("sample",item.Intent);
        Assert.Empty(item.Quantity);
    }

    [Fact]
    public async Task MixedQuoteKeepsOrderAndDeduplicatesRetry()
    {
        using var factory = new InquiryFactory();
        var repo = factory.Services.GetRequiredService<ProductRepository>();
        var draft = Draft();
        draft.Sku = "QA-area";
        draft.Unit = "Square Meter";
        var area = await repo.CreateAsync(draft);
        var piece = await repo.CreateAsync(Draft());
        await repo.SyncWebsiteAsync([area.Id, piece.Id], false, "Test");
        var client = factory.CreateClient();
        var body = new {
            name = "QA", email = "qa@example.test", message = "Quote request", intent = "quote", requestId = Guid.NewGuid(),
            lines = new[] { new InquiryLine(area.Id.ToString(), 325, "Square Meter"), new InquiryLine(piece.Id.ToString(), 40, "Piece") }
        };
        for (var i = 0; i < 2; i++)
            (await client.PostAsJsonAsync("/public/inquiries", body)).EnsureSuccessStatusCode();
        var item = Assert.Single(await factory.Services.GetRequiredService<InquiryStore>().LatestAsync(5));
        Assert.Equal("325 Square Meter, 40 Piece", item.Quantity);
        Assert.Equal(body.lines.Select(x => (x.Id,x.Quantity,x.Unit)), item.Lines.Select(x => (x.Id,x.Quantity,x.Unit)));
    }

    [Fact]
    public async Task ReceiptRequiresMatchingEmailAndDoesNotCreateAnotherInquiry()
    {
        using var factory = new InquiryFactory();
        var client = factory.CreateClient();
        var requestId = Guid.NewGuid();
        var message = new string('x', 5000);
        var data = new { requestId, message, email="qa@example.test", name="Buyer", buyerType="contractor" };
        const string path = "/public/inquiries";
        var sent = await (await client.PostAsJsonAsync(path, data)).Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        foreach (var email in new[] { data.email, "wrong@example.test" })
        {
            var response = await client.PostAsJsonAsync(path, new { requestId, email, checkReceipt=true });
            var result = await response.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
            Assert.Equal(email == data.email, result.GetProperty("received").GetBoolean());
            if (email == data.email) Assert.Equal(sent.GetProperty("number").GetString(), result.GetProperty("number").GetString());
            else Assert.DoesNotContain(sent.GetProperty("number").GetString()!, result.ToString());
        }
        var item = Assert.Single(await factory.Services.GetRequiredService<InquiryStore>().LatestAsync(5));
        Assert.Equal("contractor", item.BuyerType);
        Assert.Equal(message, item.Message);
    }

    [Fact]
    public async Task ConcurrentRetriesShareReceiptEvenAfterSendLimit()
    {
        using var factory = new InquiryFactory();
        var client = factory.CreateClient();
        const string path = "/public/inquiries";
        var data = new { name="Buyer", email="qa@example.test", requestId=Guid.NewGuid(), message="Concurrent retries" };
        var replies = await Task.WhenAll(Enumerable.Range(0,6).Select(_ => client.PostAsJsonAsync(path, data)));
        foreach (var reply in replies) reply.EnsureSuccessStatusCode();
        var store = factory.Services.GetRequiredService<InquiryStore>();
        var row = Assert.Single(await store.LatestAsync(10));
        Assert.Equal(HttpStatusCode.TooManyRequests,(await client.PostAsJsonAsync(path,data)).StatusCode);
        const string lookup = path+"?receipt=1";
        Assert.Equal(HttpStatusCode.BadRequest,(await client.PostAsJsonAsync(lookup, data with { requestId=Guid.NewGuid() })).StatusCode);
        var found = await client.PostAsJsonAsync(lookup,new { data.requestId,data.email,checkReceipt=true });
        Assert.Contains(row.Number, await found.Content.ReadAsStringAsync());
        Assert.Single(await store.LatestAsync(10));
    }

    private static ProductRecord Draft() => new()
    {
        Id = Guid.NewGuid(), Sku = "QA", Title = "Rubber gym tile", Description = "<p>Sheet</p>",
        Images = ["https://example.test/tile.jpg"], Price = 10, MinimumOrderQuantity = 10, Unit = "Piece",
        WebsiteOptions = "Blue 20mm | 1", WebsiteTranslations = "zh | Title | 地垫", TieredPrices = [new(10,10), new(100,8)]
    };

    [Fact]
    public void NumericFiltersUseOneBasisAndNormalizeTerms()
    {
        var item = WebsiteCatalogProjection.Snapshot(Draft()).Product;
        var items = new[]{item,item with {Currency="EUR"},item with {Unit="Roll"}};
        var context = new DefaultHttpContext();
        context.Request.QueryString = new QueryString("?min=8&price=10&basis=USD%2FPiece&q=rubbr");
        Assert.Equal(item,Assert.Single(WebsiteBrowse.Filter(items,context.Request.Query)));
        context.Request.QueryString = new QueryString("?price=20");
        Assert.Single(WebsiteBrowse.Filter(items,context.Request.Query));
    }

    [Fact]
    public async Task SnapshotProtectsTranslationsOptionsAndSeo()
    {
        using var factory = new InquiryFactory();
        var config = factory.Services.GetRequiredService<Microsoft.Extensions.Configuration.IConfiguration>();
        config["Release:Revision"] = new string('a', 40);
        config["Release:Assets:shop.js"] = new string('b', 24);
        var repo = factory.Services.GetRequiredService<ProductRepository>();
        var row = await repo.CreateAsync(Draft());
        var client = factory.CreateClient();
        var path = "/public/products/_product.html?lang=zh&id="+row.Id;
        Assert.Equal(HttpStatusCode.NotFound,(await client.GetAsync(path)).StatusCode);
        Assert.Equal(1,(await repo.SyncWebsiteAsync([row.Id],false,"Test")).Succeeded);
        var item = Assert.Single(await client.GetFromJsonAsync<WebsiteProduct[]>("/public/products") ?? []);
        Assert.Equal(2,item.Tiers.Length);
        Assert.Equal("Blue 20mm",Assert.Single(item.Options).Name);
        await repo.UpdateAsync(row.Id,p=>{p.WebsiteOptions="Red | 9";p.WebsiteTranslations="zh | Title | private";});
        Assert.Equal(1,(await repo.SyncWebsiteAsync([row.Id],false,"Test")).Failed);
        var html = WebUtility.HtmlDecode(await client.GetStringAsync(path));
        Assert.Contains("assets/v/" + new string('b', 24) + "/shop.js", html);
        Assert.Contains("assets/site.js?v=" + new string('a', 40), html);
        Assert.Contains("地垫",html);
        Assert.DoesNotContain("private",html);
        Assert.Contains("application/ld+json",html);
        Assert.Contains($"<img fetchpriority=\"high\" referrerpolicy=\"no-referrer\" src=\"{item.Images[0]}\"",html);
        Assert.Contains("<h1>地垫</h1>",html);
        Assert.Contains(row.Id.ToString(),await client.GetStringAsync("/public/products/_sitemap.xml"));
        Assert.Contains("products.html?cat=",await client.GetStringAsync("/public/products/_sitemap.xml"));
        await repo.SyncWebsiteAsync([row.Id],true,"Test");
        Assert.DoesNotContain(row.Id.ToString(),await client.GetStringAsync("/public/products/_sitemap.xml"));
        Assert.Equal(HttpStatusCode.NotFound,(await client.GetAsync(path)).StatusCode);
    }

    [Fact]
    public async Task InquiryValidatesPublicationQuantityOptionAndRetries()
    {
        using var factory = new InquiryFactory();
        var repo = factory.Services.GetRequiredService<ProductRepository>();
        var row = await repo.CreateAsync(Draft());
        await repo.SyncWebsiteAsync([row.Id],false,"Test");
        var client = factory.CreateClient();
        var requestId = Guid.NewGuid();
        Task<HttpResponseMessage> Send(int count,string option) => client.PostAsJsonAsync("/public/inquiries",new {
            name="QA",email="qa@example.test",message="Local quote request",requestId,
            lines=new[]{new InquiryLine(row.Id.ToString(), count,"Piece",option)}
        });
        Assert.Equal(HttpStatusCode.BadRequest,(await Send(9,"Blue 20mm")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,(await Send(10,"Red")).StatusCode);
        var results = await Task.WhenAll(Send(10,"Blue 20mm"),Send(10,"Blue 20mm"));
        Assert.All(results,r=>Assert.True(r.IsSuccessStatusCode));
        Assert.Equal(await results[0].Content.ReadAsStringAsync(),await results[1].Content.ReadAsStringAsync());
        var stored = Assert.Single(await factory.Services.GetRequiredService<InquiryStore>().LatestAsync(10));
        Assert.Equal("Blue 20mm",Assert.Single(stored.Lines).Option);
        Assert.Equal(HttpStatusCode.Conflict,(await Send(11,"Blue 20mm")).StatusCode);
        await repo.SyncWebsiteAsync([row.Id],true,"Test");
        Assert.Equal(HttpStatusCode.BadRequest,(await Send(10,"Blue 20mm")).StatusCode);
    }

    [Fact]
    public async Task ImageIsPrivateAndBounded()
    {
        using var factory = new InquiryFactory();
        var client = factory.CreateClient();
        Task<HttpResponseMessage> Send(byte[] image) => client.PostAsJsonAsync("/public/inquiries",new {
            name="QA",email="qa@example.test",message="Local quote request",image
        });
        Assert.Equal(HttpStatusCode.BadRequest,(await Send([1,2,3])).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest,(await Send(new byte[524289])).StatusCode);
        var png = Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aZkAAAAASUVORK5CYII=");
        Assert.True((await Send(png)).IsSuccessStatusCode);
        var stored = Assert.Single(await factory.Services.GetRequiredService<InquiryStore>().LatestAsync(10));
        var url = $"/api/inquiries/{stored.Id}/image";
        Assert.Equal(HttpStatusCode.Unauthorized,(await client.GetAsync(url)).StatusCode);
        var admin = factory.CreateClient();
        Assert.True((await admin.PostAsJsonAsync("/api/auth/login",new {username="boss",password=ErpFactory.AdminPassword})).IsSuccessStatusCode);
        Assert.Equal(png,await admin.GetByteArrayAsync(url));
    }

    [Fact]
    public void InvalidOperationsAreRejected()
    {
        var p = WebsiteProfile.Default();
        var block = new WebsiteBlock("banner","a","","","","https://example.test/a","","javascript:alert(1)",false);
        p.Blocks.Add(block);
        Assert.NotNull(WebsiteProfileEndpoints.Normalize(p));
        p.Blocks[0] = block with {Link=""};
        Assert.Null(WebsiteProfileEndpoints.Normalize(p));
        p.Blocks.Add(p.Blocks[0]);
        Assert.NotNull(WebsiteProfileEndpoints.Normalize(p));
    }
}
