using System.Collections.Concurrent;
using System.Text.Json;

namespace Task6Movies.Services;

public sealed class PixabayClipService
{
    private readonly HttpClient _http;
    private readonly List<string> _clipUrls = new();
    private readonly string _cacheDir;
    private readonly ConcurrentDictionary<int, SemaphoreSlim> _downloadLocks = new();

    public int PoolSize => _clipUrls.Count > 0 ? _clipUrls.Count : 20;

    public PixabayClipService()
    {
        _http = new HttpClient { Timeout = TimeSpan.FromSeconds(25) };
        _http.DefaultRequestHeaders.UserAgent.ParseAdd("Task6Movies/1.0");
        _cacheDir = Path.Combine(Directory.GetCurrentDirectory(), "clip-cache");
        Directory.CreateDirectory(_cacheDir);
    }

    public async Task LoadAsync(string? apiKey, ILogger logger)
    {
        if (string.IsNullOrWhiteSpace(apiKey))
        {
            logger.LogWarning("PIXABAY_API_KEY is not set; trailers will wait for video.");
            return;
        }

        string[] queries =
        [
            "city night", "ocean waves", "neon street", "forest mist", "rain night",
            "mountain aerial", "desert dunes", "space nebula", "traffic timelapse", "storm clouds"
        ];
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var q in queries)
        {
            try
            {
                var endpoint = $"https://pixabay.com/api/videos/?key={Uri.EscapeDataString(apiKey)}&q={Uri.EscapeDataString(q)}&per_page=50&safesearch=true";
                using var resp = await _http.GetAsync(endpoint);
                if (!resp.IsSuccessStatusCode)
                {
                    logger.LogWarning("Pixabay API returned {Status} for query '{Query}'", resp.StatusCode, q);
                    continue;
                }

                using var doc = JsonDocument.Parse(await resp.Content.ReadAsStringAsync());
                if (!doc.RootElement.TryGetProperty("hits", out var hits))
                    continue;

                foreach (var hit in hits.EnumerateArray())
                {
                    if (!hit.TryGetProperty("videos", out var videos))
                        continue;

                    var url = GetVideoUrl(videos, "small")
                              ?? GetVideoUrl(videos, "tiny")
                              ?? GetVideoUrl(videos, "medium");

                    if (url is not null && seen.Add(url))
                        _clipUrls.Add(url);
                }
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Error fetching Pixabay clips for query '{Query}'", q);
            }
        }

        _clipUrls.Sort(StringComparer.Ordinal);
        logger.LogInformation("Loaded {Count} Pixabay video clip URLs (cache dir: {CacheDir}).", _clipUrls.Count, _cacheDir);
    }

    private static string? GetVideoUrl(JsonElement videos, string quality)
    {
        if (videos.TryGetProperty(quality, out var node) &&
            node.TryGetProperty("url", out var urlProp))
        {
            var url = urlProp.GetString();
            if (!string.IsNullOrWhiteSpace(url))
                return url;
        }
        return null;
    }

    public async Task<IResult> ProxyClipAsync(int id, HttpContext ctx)
    {
        if (_clipUrls.Count == 0)
            return Results.NotFound();

        var slot = Math.Abs(id - 1) % _clipUrls.Count;
        var cachePath = Path.Combine(_cacheDir, $"clip_{slot + 1}.mp4");

        if (!File.Exists(cachePath))
        {
            var gate = _downloadLocks.GetOrAdd(slot, _ => new SemaphoreSlim(1, 1));
            await gate.WaitAsync(ctx.RequestAborted);
            try
            {
                if (!File.Exists(cachePath))
                {
                    var url = _clipUrls[slot];
                    using var resp = await _http.GetAsync(url, HttpCompletionOption.ResponseHeadersRead, ctx.RequestAborted);
                    if (!resp.IsSuccessStatusCode)
                        return Results.StatusCode((int)resp.StatusCode);

                    var tempPath = $"{cachePath}.{Guid.NewGuid():N}.tmp";
                    await using (var fs = File.Create(tempPath))
                    {
                        await resp.Content.CopyToAsync(fs, ctx.RequestAborted);
                    }
                    File.Move(tempPath, cachePath, overwrite: true);
                }
            }
            finally
            {
                gate.Release();
            }
        }

        ctx.Response.Headers["Cache-Control"] = "public, max-age=86400";
        return Results.File(cachePath, "video/mp4", enableRangeProcessing: true);
    }
}
