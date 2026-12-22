using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.DependencyInjection;

public class WebsiteCatalogProjectionTests
{
    [Fact]
    public void Project_KeepsOnlineListings_AndDropsDuplicates()
    {
        var listed = new ProductRecord
        {
            Sku = "A",
            Title = "hot selling gym rubber tile",
            RemoteStatus = "online",
            RemoteProductId = "1600123456789",
            Images = ["//sc04.alicdn.com/a.jpg"],
            Price = 12.5m,
            Currency = "CNY",
            LeadTimeDays = 3,
            Unit = "Piece",
            MinimumOrderQuantity = 10,
            Attributes = new(StringComparer.OrdinalIgnoreCase) { ["thickness"] = "20 mm", ["Material"] = "Rubber" },
            Description = "<p onclick=\"alert(1)\">Hello</p><script>alert(1)</script><img src=\"//cdn.example/a.jpg\">",
        };
        var duplicate = new ProductRecord
        {
            Sku = "B",
            Title = "Gym Rubber Tile",
            RemoteStatus = "online",
            RemoteProductId = "999",
            Images = ["https://cdn.example/b.jpg"],
        };
        var offline = new ProductRecord
        {
            Sku = "C",
            Title = "Artificial grass roll",
            RemoteStatus = "offline",
            RemoteProductId = "888",
            Images = ["https://cdn.example/c.jpg"],
        };
        var noImage = new ProductRecord
        {
            Sku = "D",
            Title = "EVA tatami mat",
            RemoteStatus = "online",
            RemoteProductId = "777",
            Images = [],
        };

        var items = WebsiteCatalogProjection.Project([listed, duplicate, offline, noImage]);

        var item = Assert.Single(items);
        Assert.Equal("1600123456789", item.Id);
        Assert.Equal("Gym Rubber Tile", item.Title);
        Assert.Equal("gym-tiles", item.Category);
        Assert.Equal("https://sc04.alicdn.com/a.jpg", item.Images[0]);
        Assert.Equal(12.5m, item.PriceMin);
        Assert.Equal("CNY", item.Currency);
        Assert.Equal(3, item.LeadTimeDays);
        Assert.Equal(10, item.Moq);
        Assert.Equal(["Material", "Rubber"], item.Specs[0]);
        Assert.Equal(["Thickness", "20 mm"], item.Specs[1]);
        Assert.Null(WebsiteCatalogProjection.Find([listed, duplicate], "999"));
        var html = WebsiteCatalogProjection.SanitizeDetail(listed.Description);
        Assert.DoesNotContain("script", html, StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("onclick", html, StringComparison.OrdinalIgnoreCase);
        Assert.Contains("<p>Hello</p>", html, StringComparison.Ordinal);
        Assert.Contains("src=\"https://cdn.example/a.jpg\"", html, StringComparison.Ordinal);
    }

    [Fact]
    public void Project_AssignsCategoryFromTheCleanedTitle()
    {
        var grass = WebsiteCatalogProjection.Project([Online("Artificial Grass for Garden", "1")]);
        var eva = WebsiteCatalogProjection.Project([Online("cheap China factory EVA tatami", "2")]);

        Assert.Equal("artificial-grass", Assert.Single(grass).Category);
        Assert.Equal("Artificial Grass for Garden", Assert.Single(grass).Title);
        Assert.Equal("eva-mats", Assert.Single(eva).Category);
        Assert.Equal("EVA Tatami", Assert.Single(eva).Title);
    }

    [Fact]
    public void Browse_RespectsUnitsAndDisplayedThicknessRanges()
    {
        var products = new[] { 10, 12, 15, 20, 25, 28, 30, 50, 60 }.Select(n => new WebsiteProduct(
            n.ToString(), "Gym tile", "gym-tiles", ["https://example.org/a.jpg"], n, n, "USD", "Piece",
            10, 7, [], [["Thickness", n + " mm"], ["Material", "EPDM"]])).ToArray();
        string[] Search(string query)
        {
            var context = new Microsoft.AspNetCore.Http.DefaultHttpContext();
            context.Request.QueryString = new Microsoft.AspNetCore.Http.QueryString("?" + query);
            return WebsiteBrowse.Filter(products, context.Request.Query).Select(p => p.Id).ToArray();
        }
        Assert.Equal(new[] { "10" }, Search("thick=10"));
        Assert.Equal(new[] { "15", "20", "25" }, Search("thick=25"));
        Assert.Equal(new[] { "30", "50" }, Search("thick=50"));
        Assert.Equal(new[] { "20" }, Search("q=20mm"));
        Assert.Equal(Search("q=20mm"), Search("q=20%20MM"));
        Assert.Equal(new[] { "20", "15" }, Search("thick=25&price=20&material=epdm&sort=price-desc"));
        Assert.Empty(Search("moq=5"));
    }

    private static ProductRecord Online(string title, string remoteId) => new()
    {
        Title = title,
        RemoteStatus = "online",
        RemoteProductId = remoteId,
        Images = ["https://cdn.example/a.jpg"],
    };
}

public class WebsiteCatalogEndpointTests(ErpFactory factory) : IClassFixture<ErpFactory>
{
    [Fact]
    public async Task PublicCatalog_ChangesOnlyAfterExplicitSync_AndProtectsLastGoodPublication()
    {
        var repo = factory.Services.GetRequiredService<ProductRepository>();
        var created = await repo.CreateAsync(new ProductRecord
        {
            Sku = "WEB-" + Guid.NewGuid().ToString("N")[..8],
            Title = "hot selling gym rubber tile",
            RemoteStatus = "online",
            RemoteProductId = "1600123456789",
            Images = ["//sc04.alicdn.com/a.jpg", "//sc04.alicdn.com/b.jpg", "//sc04.alicdn.com/c.jpg"],
            Price = 12.5m,
            MinimumOrderQuantity = 10,
            Description = "<p>Hello</p><script>alert(1)</script>",
        });

        using var request = new HttpRequestMessage(HttpMethod.Get, "/public/products");
        request.Headers.Add("Origin", "http://localhost:5180");
        var anonymous = factory.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized, (await anonymous.PostAsJsonAsync("/api/website/catalog/sync", new { productIds = new[] { created.Id } })).StatusCode);
        var admin = factory.CreateClient(new Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactoryClientOptions { HandleCookies = true });
        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsJsonAsync("/api/auth/login", new { username = "boss", password = ErpFactory.AdminPassword, remember = false })).StatusCode);
        var before = await anonymous.GetFromJsonAsync<JsonElement>("/public/products");
        Assert.DoesNotContain(before.EnumerateArray(), x => x.GetProperty("id").GetString() == "1600123456789");
        var firstSync = await admin.PostAsJsonAsync("/api/website/catalog/sync", new { productIds = new[] { created.Id } });
        Assert.Equal(HttpStatusCode.OK, firstSync.StatusCode);
        Assert.Equal(1, (await firstSync.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("succeeded").GetInt32());
        var catalog = factory.Services.GetRequiredService<WebsiteCatalog>();
        var reads = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => Task.Run(() => catalog.ListAsync())));
        Assert.All(reads, items => Assert.Same(reads[0], items));
        var listResponse = await factory.CreateClient().SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, listResponse.StatusCode);
        Assert.Matches(@"^catalog;dur=\d+\.\d{2}$", Assert.Single(listResponse.Headers.GetValues("Server-Timing")));
        Assert.Equal("http://localhost:5180", listResponse.Headers.GetValues("Access-Control-Allow-Origin").Single());
        var list = await listResponse.Content.ReadFromJsonAsync<JsonElement>();
        var item = Assert.Single(list.EnumerateArray(), x => x.GetProperty("id").GetString() == "1600123456789");
        Assert.Equal("Gym Rubber Tile", item.GetProperty("title").GetString());

        var page = await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=list&q=gym%20rubber&limit=1");
        Assert.Single(page.GetProperty("items").EnumerateArray());
        Assert.True(page.GetProperty("total").GetInt32() >= 1);
        var cards = await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=list&cards=1&lang=en&cat=gym-tiles&q=gym%20rubber&ids=1600123456789");
        Assert.Equal(cards.GetProperty("counts").GetProperty("gym-tiles").GetInt32(), cards.GetProperty("total").GetInt32());
        Assert.Equal(2, cards.GetProperty("extra")[0].GetProperty("images").GetArrayLength());
        Assert.Equal(2, cards.GetProperty("items")[0].GetProperty("images").GetArrayLength());
        Assert.Equal(3, page.GetProperty("items")[0].GetProperty("images").GetArrayLength());
        var original = await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=product&id=1600123456789");
        Assert.Equal(3, original.GetProperty("items")[0].GetProperty("images").GetArrayLength());
        var home = await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=home");
        Assert.NotEmpty(home.GetProperty("groups").EnumerateArray());
        var full = await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=product&id=1600123456789");
        Assert.Equal("1600123456789", full.GetProperty("items")[0].GetProperty("id").GetString());
        Assert.Contains("Hello", full.GetProperty("description").GetString());
        var detail = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/public/products/1600123456789");
        Assert.Contains("Hello", detail.GetProperty("description").GetString());
        Assert.DoesNotContain("script", detail.GetProperty("description").GetString(), StringComparison.OrdinalIgnoreCase);

        await repo.UpdateAsync(created.Id, product =>
        {
            product.Title = "Outdoor playground paver";
            product.Price = 9m;
            product.Description = "<p>Updated details</p>";
            product.RemoteStatus = "offline";
        });
        var edited = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/public/products");
        var updated = Assert.Single(edited.EnumerateArray(), x => x.GetProperty("id").GetString() == "1600123456789");
        Assert.Equal("Gym Rubber Tile", updated.GetProperty("title").GetString());
        Assert.Equal(12.5m, updated.GetProperty("priceMin").GetDecimal());
        var rows = await admin.GetFromJsonAsync<JsonElement>("/api/catalog/products");
        var row = rows.EnumerateArray().Single(x => x.GetProperty("id").GetGuid() == created.Id);
        Assert.True(row.GetProperty("hasWebsiteChanges").GetBoolean());
        Assert.Equal("", row.GetProperty("description").GetString());
        Assert.Equal(JsonValueKind.Null, row.GetProperty("websitePublication").ValueKind);
        Assert.Equal("1600123456789", row.GetProperty("websitePublicId").GetString());
        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsJsonAsync("/api/website/catalog/sync", new { productIds = new[] { created.Id } })).StatusCode);
        var synced = await anonymous.GetFromJsonAsync<JsonElement>("/public/products");
        var published = synced.EnumerateArray().Single(x => x.GetProperty("id").GetString() == "1600123456789");
        Assert.Equal("Outdoor Playground Paver", published.GetProperty("title").GetString());
        Assert.Equal(9m, published.GetProperty("priceMin").GetDecimal());
        var refreshed = await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=home");
        Assert.Contains(refreshed.GetProperty("items").EnumerateArray(), p =>
            p.GetProperty("id").GetString() == "1600123456789" && p.GetProperty("priceMin").GetDecimal() == 9m);
        Assert.Equal(refreshed.GetProperty("groups").GetRawText(),
            (await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=list&limit=1")).GetProperty("groups").GetRawText());
        Assert.Contains("Updated details", (await anonymous.GetFromJsonAsync<JsonElement>("/public/products/1600123456789")).GetProperty("description").GetString());

        await repo.UpdateAsync(created.Id, product => product.Description = "");
        var invalid = await admin.PostAsJsonAsync("/api/website/catalog/sync", new { productIds = new[] { created.Id } });
        Assert.Equal(1, (await invalid.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("failed").GetInt32());
        Assert.Contains("Updated details", (await anonymous.GetFromJsonAsync<JsonElement>("/public/products/1600123456789")).GetProperty("description").GetString());

        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsJsonAsync("/api/website/catalog/unpublish", new { productIds = new[] { created.Id } })).StatusCode);
        var hidden = await factory.CreateClient().GetFromJsonAsync<JsonElement>("/public/products");
        Assert.DoesNotContain(hidden.EnumerateArray(), x => x.GetProperty("id").GetString() == "1600123456789");
        var hiddenHome = await anonymous.GetFromJsonAsync<JsonElement>("/public/products?view=home");
        Assert.DoesNotContain(hiddenHome.GetProperty("items").EnumerateArray(), p => p.GetProperty("id").GetString() == "1600123456789");
        Assert.Equal(hidden.GetArrayLength(), hiddenHome.GetProperty("groups").EnumerateArray().Sum(g=>g.GetProperty("count").GetInt32()));
        Assert.Equal(HttpStatusCode.NotFound, (await factory.CreateClient().GetAsync("/public/products/1600123456789")).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await admin.PostAsJsonAsync("/api/website/catalog/sync", new { productIds = Array.Empty<Guid>() })).StatusCode);

        Assert.Equal(HttpStatusCode.OK, (await admin.PostAsJsonAsync("/api/users", new { username = "web-op", password = "operator-password", role = "Operator", accountIds = Array.Empty<Guid>() })).StatusCode);
        var op = factory.CreateClient(new Microsoft.AspNetCore.Mvc.Testing.WebApplicationFactoryClientOptions { HandleCookies = true });
        Assert.Equal(HttpStatusCode.OK, (await op.PostAsJsonAsync("/api/auth/login", new { username = "web-op", password = "operator-password", remember = false })).StatusCode);
        foreach (var action in new[] { "sync", "unpublish" })
            Assert.Equal(HttpStatusCode.Forbidden, (await op.PostAsJsonAsync($"/api/website/catalog/{action}", new { productIds = new[] { created.Id } })).StatusCode);
    }
}
