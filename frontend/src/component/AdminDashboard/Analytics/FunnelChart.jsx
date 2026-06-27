const FunnelView = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white p-6 rounded shadow text-gray-500">
        Funnel data not available yet
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">
        Booking Funnel
      </h3>

      <div className="space-y-3">
        {data.map((step, index) => {
          const width = maxValue
            ? (step.value / maxValue) * 100
            : 0;

          return (
            <div key={index}>
              <div className="flex justify-between text-sm mb-1">
                <span>{step.step}</span>
                <span className="font-semibold">
                  {step.value}
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded h-3">
                <div
                  className="bg-blue-500 h-3 rounded transition-all"
                  style={{ width: `${width}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FunnelView;
