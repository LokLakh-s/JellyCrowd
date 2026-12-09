namespace Jellyfin.Plugin.JellyCrowd.Services;

/// <summary>
/// What the automatic next-season request did for one played episode.
/// </summary>
public enum NextSeasonOutcome
{
  /// <summary>The administrator does not offer the feature.</summary>
  Disabled,

  /// <summary>The user has not opted in.</summary>
  NotOptedIn,

  /// <summary>Not near the end of the season yet, or there is no next season.</summary>
  NotYet,

  /// <summary>The next season was already dealt with for this user.</summary>
  AlreadyHandled,

  /// <summary>The next season is already in the library (there is nothing to fetch).</summary>
  AlreadyInLibrary,

  /// <summary>The next season was requested.</summary>
  Requested,

  /// <summary>The normal rules refused it (already on its way, quota, limits, parental restriction…).</summary>
  Refused,

  /// <summary>A check could not be made right now; it will be tried again on a later episode.</summary>
  Unavailable,
}
