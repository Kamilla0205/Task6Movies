using System.Security.Cryptography;
using System.Text;
using Bogus;
using Task6Movies.Models;

namespace Task6Movies.Services;

public sealed class MovieGeneratorService
{
    public List<MovieDto> GeneratePage(
        LocaleConfig cfg,
        string seed,
        int page,
        int pageSize,
        double likes,
        double reviews,
        int clipPoolSize)
    {
        var startIndex = (page - 1) * pageSize + 1;
        var items = new List<MovieDto>(pageSize);

        for (var i = 0; i < pageSize; i++)
        {
            var index = startIndex + i;
            var movieSeed = DeriveSeed(seed, cfg.Id, index, "core");
            var likesSeed = DeriveSeed(seed, cfg.Id, index, "likes");
            var reviewsSeed = DeriveSeed(seed, cfg.Id, index, "reviews");
            var trailerSeed = DeriveSeed(seed, cfg.Id, index, "trailer");

            var movieRng = new Random(movieSeed);
            var faker = new Faker(cfg.BogusLocale) { Random = new Randomizer(movieSeed) };

            var title = GenerateTitle(cfg, movieRng);
            var genre = cfg.Genres[movieRng.Next(cfg.Genres.Length)];
            var year = movieRng.Next(1985, 2027);
            var actors = Enumerable.Range(0, movieRng.Next(2, 5))
                .Select(_ => faker.Name.FullName())
                .ToArray();

            var likeCount = SampleAverage(new Random(likesSeed), likes);
            var reviewCount = SampleAverage(new Random(reviewsSeed), reviews);
            var reviewList = new List<ReviewDto>(reviewCount);

            for (var r = 0; r < reviewCount; r++)
            {
                var rSeed = DeriveSeed(seed, cfg.Id, index, $"review-{r}");
                var rRng = new Random(rSeed);
                var rFaker = new Faker(cfg.BogusLocale) { Random = new Randomizer(rSeed) };
                var text = cfg.ReviewTemplates[rRng.Next(cfg.ReviewTemplates.Length)]
                    .Replace("{genre}", genre)
                    .Replace("{actor}", actors[rRng.Next(actors.Length)]);

                reviewList.Add(new ReviewDto(
                    Author: rFaker.Name.FullName(),
                    Rating: Math.Round(2.5 + rRng.NextDouble() * 2.5, 1),
                    Text: text));
            }

            var tRng = new Random(trailerSeed);
            var trailer = new TrailerBlueprint(
                DurationSec: tRng.Next(6, 10),
                ClipIndices:
                [
                    tRng.Next(1, clipPoolSize + 1),
                    tRng.Next(1, clipPoolSize + 1),
                    tRng.Next(1, clipPoolSize + 1)
                ],
                Transition: TrailerPresets.Transitions[tRng.Next(TrailerPresets.Transitions.Length)],
                TitleAnimation: TrailerPresets.TitleAnimations[tRng.Next(TrailerPresets.TitleAnimations.Length)],
                FilterPreset: TrailerPresets.FilterPresets[tRng.Next(TrailerPresets.FilterPresets.Length)],
                PlaybackRate: Math.Round(0.8 + tRng.NextDouble() * 0.5, 2),
                ZoomStart: Math.Round(1.0 + tRng.NextDouble() * 0.15, 2),
                ZoomEnd: Math.Round(1.15 + tRng.NextDouble() * 0.2, 2),
                Tagline: cfg.Taglines[tRng.Next(cfg.Taglines.Length)],
                FeaturedActor: actors[0],
                AudioPreset: TrailerPresets.AudioPresets[tRng.Next(TrailerPresets.AudioPresets.Length)],
                HueShiftDeg: tRng.Next(-30, 31));

            items.Add(new MovieDto(index, title, actors, year, genre, likeCount, reviewList, trailer));
        }

        return items;
    }

    private static int DeriveSeed(string userSeed, string locale, int index, string salt)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes($"{userSeed}|{locale}|{index}|{salt}"));
        return BitConverter.ToInt32(bytes, 0);
    }

    private static int SampleAverage(Random rng, double average)
    {
        var whole = (int)Math.Floor(average);
        return whole + (rng.NextDouble() < (average - whole) ? 1 : 0);
    }

    private static string GenerateTitle(LocaleConfig cfg, Random rng) =>
        cfg.TitlePatterns[rng.Next(cfg.TitlePatterns.Length)]
            .Replace("{adj}", cfg.TitleAdjectives[rng.Next(cfg.TitleAdjectives.Length)])
            .Replace("{noun}", cfg.TitleNouns[rng.Next(cfg.TitleNouns.Length)])
            .Replace("{noun2}", cfg.TitleNouns[rng.Next(cfg.TitleNouns.Length)])
            .Replace("{num}", rng.Next(2, 99).ToString());
}
