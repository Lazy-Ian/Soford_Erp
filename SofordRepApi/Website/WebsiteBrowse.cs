using System.Globalization;
using System.Text.RegularExpressions;

/// <summary>Only published snapshots are passed to these public views.</summary>
public static class WebsiteBrowse
{
    private static readonly Regex Units = new(@"(\d)\s+(mm|cm|m²|kg)(?!\w)", RegexOptions.Compiled);
    private static readonly Regex Numbers = new(@"\d+(?:\.\d+)?", RegexOptions.Compiled);
    // Canonical catalog terms, in en/zh/es/pt/fr/de/ru/ar order.
    private static readonly string[][] SearchTerms =
    [
        ["rubber","橡胶","caucho","borracha","caoutchouc","gummi","резина","مطاط"],
        ["grass","草坪","césped","grama","gazon","rasen","трава","عشب"],
        ["floor","地板","suelo","piso","sol","boden","пол","أرضية"],
        ["mat","垫子","esterilla","tapete","tapis","matte","коврик","حصيرة"],
        ["tile","地砖","baldosa","placa","dalle","fliese","плитка","بلاط"],
        ["roll","卷材","rollo","rolo","rouleau","rolle","рулон","لفة"],
        ["gym","健身房","gimnasio","academia","gymnase","fitnessstudio","спортзал","نادي"],
        ["black","黑色","negro","preto","noir","schwarz","черный","أسود"],
        ["blue","蓝色","azul","azul","bleu","blau","синий","أزرق"],
        ["green","绿色","verde","verde","vert","grün","зеленый","أخضر"],
        ["mm","毫米","milímetros","milímetros","millimètres","millimeter","мм","مم"]
    ];
    private static readonly Dictionary<string,string> Aliases = SearchTerms
        .SelectMany(row=>row.Select(term=>(term,canonical:row[0]))).Distinct().ToDictionary(x=>x.term,x=>x.canonical);

    public static IEnumerable<string[]> Vocabulary => SearchTerms.Select(row=>row.ToArray());

    public static string SearchQuery(string value)
    {
        var text = value.ToLowerInvariant().Replace("人造草坪","grass").Replace("人造草","grass").Replace("橡胶地垫","rubber mat")
            .Replace("地垫","mat").Replace("goma","rubber").Replace("橡胶"," rubber ").Replace("毫米","mm");
        return Normalize(Regex.Replace(text, @"[\p{L}]+", m=>Aliases.GetValueOrDefault(m.Value,m.Value)));
    }

    private static string Normalize(string text) => Units.Replace(Regex.Replace(Units.Replace(text.ToLowerInvariant(), "$1$2").Trim(),
        @"\b(turf|grass|rubbr|rubber|mats|tiles|millimeters?|millimetres?)\b", m => m.Value switch
        {
            "turf" => "grass", "rubbr" => "rubber", "mats" => "mat", "tiles" => "tile",
            "grass" or "rubber" => m.Value, _ => "mm"
        }), "$1$2");
    // Avoid substring matches such as "material" for mat or "commercial" for mm.
    private static bool MatchesTerm(string text, string term) => term switch
    {
        "mat" => Regex.IsMatch(text, @"(?<![a-z])mat(?:ting)?(?![a-z])"),
        "mm" => Regex.IsMatch(text, @"(?<![a-z])mm(?=x[0-9]|[^a-z]|$)"),
        _ => text.Contains(term, StringComparison.Ordinal)
    };

    private static string Spec(WebsiteProduct p, string name) => p.Specs.FirstOrDefault(row => row[0] == name)?[1] ?? "";

    private static IEnumerable<decimal> Thickness(WebsiteProduct product)
    {
        var value = Spec(product, "Thickness");
        if (value.Length == 0) value = Spec(product, "Pile height");
        if (!value.Contains("mm", StringComparison.OrdinalIgnoreCase)) yield break;
        foreach (Match m in Numbers.Matches(value))
            if (decimal.TryParse(m.Value, CultureInfo.InvariantCulture, out var n) && n is > 0 and <= 80) yield return n;
    }

    public static IEnumerable<WebsiteProduct> Filter(IReadOnlyList<WebsiteProduct> items, IQueryCollection query) =>
        Sort(Match(items, query, includeCategory: true), query["sort"].ToString());

    private static IEnumerable<WebsiteProduct> Match(IReadOnlyList<WebsiteProduct> items, IQueryCollection query, bool includeCategory)
    {
        var category = query["cat"].ToString();
        var thick = query["thick"].ToString();
        var terms = SearchQuery(query["q"].ToString()).Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries);
        var fields = new[] { ("material","Material"), ("color","Color"), ("use","Application"), ("size","Size") }
            .Select(x => (Name: x.Item2, Value: SearchQuery(query[x.Item1].ToString()))).Where(x => x.Value.Length > 0).ToArray();
        var hasMoq = int.TryParse(query["moq"], out var moq);
        var hasPrice = decimal.TryParse(query["price"], NumberStyles.Float, CultureInfo.InvariantCulture, out var price);
        var hasMin = decimal.TryParse(query["min"], NumberStyles.Float, CultureInfo.InvariantCulture, out var min);
        var basis = query["basis"].ToString();
        if ((hasMoq || hasPrice || hasMin) && basis.Length == 0)
            basis = items.GroupBy(p => p.Currency + "/" + p.Unit).MaxBy(g => g.Count())?.Key ?? "";
        var hasCategory = includeCategory && WebsiteCatalogProjection.ValidCategory(category);
        return items.Where(p =>
        {
            if (basis.Length > 0 && basis != p.Currency + "/" + p.Unit) return false;
            if ((hasMin || hasPrice) && (p.PriceMin <= 0 || hasMin && p.PriceMin < min)) return false;
            if (hasCategory && p.Category != category || hasMoq && p.Moq > moq || hasPrice && p.PriceMin > price) return false;
            if (thick is "10" or "25" or "50" && !Thickness(p).Any(n => thick switch
                { "10" => n <= 10, "25" => n is >= 15 and <= 25, _ => n is >= 30 and <= 50 })) return false;
            if (fields.Any(f => !Normalize(Spec(p, f.Name)).Contains(f.Value))) return false;
            if (terms.Length == 0) return true;
            var haystack = Normalize(string.Join(" ", new[] { p.Title }.Concat(p.Translations.Where(t=>t.Field=="Title").Select(t=>t.Value)).Concat(p.Keywords).Concat(p.Specs.Select(x => x[1]))));
            return terms.All(term => MatchesTerm(haystack, term));
        });
    }

    private static IEnumerable<WebsiteProduct> Sort(IEnumerable<WebsiteProduct> filtered, string sort) =>
        sort switch
        {
            "price-asc" => filtered.OrderBy(p => p.Currency).ThenBy(p => p.Unit).ThenBy(p => p.PriceMin),
            "price-desc" => filtered.OrderBy(p => p.Currency).ThenBy(p => p.Unit).ThenByDescending(p => p.PriceMin),
            "moq" => filtered.OrderBy(p => p.Unit).ThenBy(p => p.Moq),
            _ => filtered
        };

    internal sealed record Summary(string[] Bases, object[] Groups, WebsiteProduct[] Featured);

    internal static Summary Summarize(IReadOnlyList<WebsiteProduct> all)
    {
        var bases = all.GroupBy(p => p.Currency + "/" + p.Unit).OrderByDescending(g => g.Count()).Select(g => g.Key).ToArray();
        var categories = all.GroupBy(p => p.Category).ToArray();
        var groups = categories.Select(group =>
        {
            var primary = group.GroupBy(p => (p.Currency, p.Unit)).MaxBy(g => g.Count())!;
            var thickness = group.SelectMany(Thickness).ToArray();
            return new {
                id = group.Key, count = group.Count(), first = new { images = group.First().Images.Take(1).ToArray() },
                primary.Key.Currency, primary.Key.Unit, price = primary.Min(p => p.PriceMin),
                range = thickness.Length == 0 ? Array.Empty<decimal>() : new[] { thickness.Min(), thickness.Max() }
            };
        }).ToArray();
        return new(bases, groups, categories.SelectMany(g => g.Take(g.Key == "gym-tiles" ? 5 : 4)).ToArray());
    }

    public static async Task<object> ViewAsync(WebsiteCatalog catalog, IQueryCollection query)
    {
        var snapshot = await catalog.ReadAsync();
        var all = snapshot.Items;
        var view = query["view"].ToString();
        if (view == "suggest")
            return new { suggestions = Filter(all, query).Select(p =>
                p.Translations.FirstOrDefault(t=>t.Lang==query["lang"] && t.Field=="Title")?.Value ?? p.Title).Distinct().Take(5) };
        if (view is not ("home" or "list" or "product")) return all;

        var (bases, groups, featured) = snapshot.Summary.Value;
        var id = query["id"].ToString();
        var ids = query["ids"].ToString().Split(',', StringSplitOptions.RemoveEmptyEntries).Take(48).ToHashSet();
        if (view == "home") ids.Add(id);
        var extra = ids.Count == 0 ? Array.Empty<WebsiteProduct>() : all.Where(p => ids.Contains(p.Id)).ToArray();
        string? description = null;
        int total = all.Count;
        WebsiteProduct[] items;
        Dictionary<string,int>? counts = null;
        if (view == "list")
        {
            // Count facets and page the same filtered sequence without matching the search twice.
            var category = query["cat"].ToString();
            var scoped = WebsiteCatalogProjection.ValidCategory(category);
            var counted = Match(all, query, includeCategory: false).ToArray();
            counts = counted.GroupBy(p => p.Category).ToDictionary(g => g.Key, g => g.Count());
            var matches = scoped ? counted.Where(p => p.Category == category) : counted;
            total = scoped ? counts.GetValueOrDefault(category) : counted.Length;
            var offset = int.TryParse(query["offset"], out var start) ? Math.Max(0, start) : 0;
            var limit = int.TryParse(query["limit"], out var size) ? Math.Clamp(size, 1, 5000) : 24;
            items = Sort(matches, query["sort"].ToString()).Skip(offset).Take(limit).ToArray();
            if (query["cards"] == "1")
            {
                // Card and hover images only. Preserve option references and the complete detail view.
                var lang = query["lang"].ToString();
                WebsiteProduct Card(WebsiteProduct p) => p with
                {
                    Images = p.Images.Take(Math.Max(2, p.Options.Select(o => o.Image).DefaultIfEmpty().Max())).ToArray(),
                    Keywords = [],
                    Translations = p.Translations.Where(t => t.Lang == lang && t.Field != "Description").ToArray()
                };
                items = items.Select(Card).ToArray();
                extra = extra.Select(Card).ToArray();
            }
        }
        else if (view == "product")
        {
            var requested = all.FirstOrDefault(p => p.Id == id);
            items = [];
            if (requested is not null)
            {
                description = snapshot.Descriptions.GetValueOrDefault(id);
                if (description is not null)
                    items = [requested, .. all.Where(p => p.Category == requested.Category && p.Id != id).Take(3)];
            }
        }
        else items = featured;
        return new { items, total, bases, counts, size = all.Count, groups, extra, description };
    }
}
