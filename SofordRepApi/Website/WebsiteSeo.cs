using System.Net;
using System.Text.Json;
using System.Xml.Linq;

public static class WebsiteSeo
{
    internal static readonly string[] Languages = ["en","zh","es","pt","fr","de","ru","ar"];
    private static readonly Lazy<string> Template = new(() =>
    {
        using var reader = new StreamReader(typeof(WebsiteSeo).Assembly.GetManifestResourceStream("Website.Product.html")!);
        return reader.ReadToEnd();
    });

    private static string Root(IConfiguration config) =>
        (config["Website:PublicBaseUrl"] ?? "https://stepnex.cn/soford").TrimEnd('/') + "/";

    public static void Map(WebApplication app)
    {
        app.MapGet("/public/products/_sitemap.xml", async (WebsiteCatalog catalog, IConfiguration config, HttpContext http) =>
        {
            http.Response.Headers.CacheControl = "no-cache";
            var root = Root(config);
            XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";
            var products = await catalog.ListAsync();
            var urls = new[] { "", "products.html" }
                .Concat(products.Select(p => p.Category).Where(WebsiteCatalogProjection.ValidCategory)
                    .Distinct().Select(category => "products.html?cat=" + category))
                .Concat(products.Select(p => "product.html?id=" + p.Id));
            var xml = new XElement(ns+"urlset", urls.Select(u=>new XElement(ns+"url",new XElement(ns+"loc",root+u))));
            return Results.Text(xml.ToString(), "application/xml");
        }).AllowAnonymous();

        app.MapGet("/public/products/_product.html", async (WebsiteCatalog catalog, IConfiguration config, HttpContext http) =>
        {
            http.Response.Headers.CacheControl = "no-store";
            var id = http.Request.Query["id"].ToString();
            var lang = http.Request.Query["lang"].ToString();
            if (!Languages.Contains(lang)) lang = "en";
            var template = Template.Value;
            if (config["Release:Revision"] is { Length: 40 } revision && revision.All(Uri.IsHexDigit))
                template = System.Text.RegularExpressions.Regex.Replace(template,
                    @"assets/([a-z0-9-]+\.(?:css|js))\?v=[a-zA-Z0-9-]+", match =>
                    {
                        var file = match.Groups[1].Value;
                        var key = config["Release:Assets:" + file];
                        return key is { Length: 24 } && key.All(Uri.IsHexDigit)
                            ? $"assets/v/{key}/{file}" : $"assets/{file}?v={revision}";
                    });
            var product = (await catalog.ListAsync()).FirstOrDefault(p => p.Id == id);
            if (product == null)
                return Results.Content(template.Replace("</head>", "<meta name=\"robots\" content=\"noindex\"></head>"), "text/html",statusCode:404);

            string? Translation(string key) => product.Translations.FirstOrDefault(t=>t.Lang==lang && t.Field==key)?.Value;
            string Encode(string value) => WebUtility.HtmlEncode(value);
            var title = Translation("Title") ?? product.Title;
            var description = Translation("Description") ?? string.Join(" · ", new[]{title}.Concat(
                product.Specs.Take(4).Select(s=>Translation(s[0]) ?? s[1])));
            var image = product.Images.FirstOrDefault() ?? "";
            var url = Root(config)+"product.html?id="+id;
            string Link(string locale) => locale=="en" ? url : url+"&lang="+locale;
            var canonical = Link(lang);
            var alternate = string.Concat(Languages.Select(l=>$"<link rel=\"alternate\" hreflang=\"{l}\" href=\"{Encode(Link(l))}\">"));
            var schema = JsonSerializer.Serialize(new Dictionary<string,object>{
                ["@context"]="https://schema.org", ["@type"]="Product", ["name"]=title, ["description"]=description,
                ["image"]=product.Images, ["url"]=canonical
            });
            var html = template;
            var head = $"""
                <title>{Encode(title)} — Soford</title>
                <meta name="description" content="{Encode(description)}">
                <meta property="og:type" content="product">
                <meta property="og:title" content="{Encode(title)}">
                <meta property="og:description" content="{Encode(description)}">
                <meta property="og:image" content="{Encode(image)}">
                <meta property="og:url" content="{Encode(canonical)}">
                <link rel="canonical" href="{Encode(canonical)}">{alternate}
                <script type="application/ld+json">{schema}</script>
                """;
            html = html.Replace("<html lang=\"en\">",$"<html lang=\"{lang}\" dir=\"{(lang=="ar"?"rtl":"ltr")}\">")
                .Replace("<!--product-photo-->", image.Length == 0 ? "" :
                    $"<img fetchpriority=\"high\" referrerpolicy=\"no-referrer\" src=\"{Encode(image)}\" alt=\"{Encode(title)}\">")
                .Replace("<!--product-copy-->", $"<h1>{Encode(title)}</h1><p>{Encode(description)}</p>");
            var first = html.IndexOf("<title>",StringComparison.Ordinal);
            var end = html.IndexOf('>',html.IndexOf("<meta name=\"description\"",StringComparison.Ordinal))+1;
            return Results.Content(html[..first]+head+html[end..],"text/html");
        }).AllowAnonymous();
    }
}
