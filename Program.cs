using Task6Movies.Services;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();

var localeStore = new LocaleStore(app.Environment.ContentRootPath);
var clipService = new PixabayClipService();
var generator = new MovieGeneratorService();

await clipService.LoadAsync(Environment.GetEnvironmentVariable("PIXABAY_API_KEY"), app.Logger);

app.MapGet("/api/locales", () => Results.Ok(localeStore.GetSummaries()));

app.MapGet("/api/clip/{id:int}", (int id, HttpContext ctx) => clipService.ProxyClipAsync(id, ctx));

app.MapGet("/api/movies", (
    string locale = "en-US",
    string seed = "42",
    int page = 1,
    int pageSize = 20,
    double likes = 3.5,
    double reviews = 2.0) =>
{
    var cfg = localeStore.GetOrDefault(locale);
    page = Math.Max(1, page);
    pageSize = Math.Clamp(pageSize, 1, 50);
    likes = Math.Clamp(likes, 0.0, 10.0);
    reviews = Math.Clamp(reviews, 0.0, 10.0);
    var normalizedSeed = string.IsNullOrWhiteSpace(seed) ? "0" : seed.Trim();

    var items = generator.GeneratePage(cfg, normalizedSeed, page, pageSize, likes, reviews, clipService.PoolSize);
    return Results.Ok(new { page, pageSize, locale = cfg.Id, seed = normalizedSeed, items });
});


app.Run();
