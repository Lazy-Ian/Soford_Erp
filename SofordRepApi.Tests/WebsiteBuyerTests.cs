using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;

public class WebsiteBuyerTests
{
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
        Assert.Contains("地垫",html);
        Assert.DoesNotContain("private",html);
        Assert.Contains("application/ld+json",html);
        Assert.Contains(row.Id.ToString(),await client.GetStringAsync("/public/products/_sitemap.xml"));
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
