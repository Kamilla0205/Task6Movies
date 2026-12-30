namespace Task6Movies.Models;

public static class TrailerPresets
{
    public static readonly string[] Transitions = ["fade", "wipe-left", "zoom-blur", "flash-cut"];
    public static readonly string[] TitleAnimations = ["rise", "tracking-expand", "glitch-reveal", "zoom-slam"];
    public static readonly string[] FilterPresets = ["noir", "teal-orange", "warm-vintage", "cyber-cool", "high-contrast"];
    public static readonly string[] AudioPresets = ["epic-brass", "dark-pulse", "ambient-sci-fi", "percussive-drive"];
}

public sealed record LocaleConfig(
    string Id,
    string DisplayName,
    string BogusLocale,
    string[] Genres,
    string[] TitleAdjectives,
    string[] TitleNouns,
    string[] TitlePatterns,
    string[] Taglines,
    string[] ReviewTemplates);

public sealed record ReviewDto(string Author, double Rating, string Text);

public sealed record TrailerBlueprint(
    int DurationSec,
    int[] ClipIndices,
    string Transition,
    string TitleAnimation,
    string FilterPreset,
    double PlaybackRate,
    double ZoomStart,
    double ZoomEnd,
    string Tagline,
    string FeaturedActor,
    string AudioPreset,
    int HueShiftDeg);

public sealed record MovieDto(
    int Index,
    string Title,
    string[] Actors,
    int Year,
    string Genre,
    int Likes,
    List<ReviewDto> Reviews,
    TrailerBlueprint Trailer);
