using System.Text.Json;
using Task6Movies.Models;

namespace Task6Movies.Services;

public sealed class LocaleStore
{
    private readonly Dictionary<string, LocaleConfig> _locales;

    public LocaleStore(string contentRootPath)
    {
        var localesPath = Path.Combine(contentRootPath, "locales");
        var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

        _locales = Directory.GetFiles(localesPath, "*.json")
            .Select(file => JsonSerializer.Deserialize<LocaleConfig>(File.ReadAllText(file), options))
            .Where(c => c is not null)
            .ToDictionary(c => c!.Id, c => c!, StringComparer.OrdinalIgnoreCase);
    }

    public IEnumerable<object> GetSummaries() =>
        _locales.Values.Select(l => new { l.Id, l.DisplayName });

    public LocaleConfig GetOrDefault(string locale) =>
        _locales.TryGetValue(locale, out var cfg) ? cfg : _locales["en-US"];
}
