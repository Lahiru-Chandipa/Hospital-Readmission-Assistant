using System.Collections.Concurrent;
using ReadmissionApi.Models;

namespace ReadmissionApi.Services;

// Keeps the most recent predictions in memory (replace with a database table for production)
public class PredictionStore
{
    private const int MaxItems = 200;
    private readonly ConcurrentQueue<PredictionRecord> _items = new();
    private int _nextId;

    public PredictionRecord Add(PredictionResult result)
    {
        var record = new PredictionRecord
        {
            Id = Interlocked.Increment(ref _nextId),
            EncounterId = result.EncounterId,
            RiskProbability = result.RiskProbability,
            RiskTier = result.RiskTier,
            FollowUpFlag = result.FollowUpFlag,
            CreatedAt = DateTime.UtcNow,
        };
        _items.Enqueue(record);
        while (_items.Count > MaxItems && _items.TryDequeue(out _))
        {
        }
        return record;
    }

    public IReadOnlyList<PredictionRecord> Recent(int take) => _items.Reverse().Take(take).ToList();
}