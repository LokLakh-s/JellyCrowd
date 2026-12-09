using System;
using System.Threading;
using System.Threading.Tasks;

namespace Jellyfin.Plugin.JellyCrowd.Services;

/// <summary>
/// Requests the next season of a show for a user who nears the end of the current one, when the
/// administrator offers it and the user opted in. Goes through <see cref="IRequestCreationService"/>, so
/// the request follows the normal path; each season is dealt with once per user.
/// </summary>
public interface INextSeasonRequester
{
  /// <summary>
  /// Considers the next season after a user started an episode.
  /// </summary>
  /// <param name="userId">The user who started playback.</param>
  /// <param name="seriesTmdbId">The show's TMDB id.</param>
  /// <param name="seriesName">The show's name, as the library shows it.</param>
  /// <param name="season">The season of the episode.</param>
  /// <param name="episode">The episode number.</param>
  /// <param name="cancellationToken">The cancellation token.</param>
  /// <returns>What was done.</returns>
  Task<NextSeasonOutcome> ConsiderAsync(Guid userId, int seriesTmdbId, string seriesName, int season, int episode, CancellationToken cancellationToken);
}
