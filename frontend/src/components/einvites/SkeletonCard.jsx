export default function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden animate-pulse">
      {/* Header */}
      <div className="p-6 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gray-100 flex-shrink-0" />
          <div>
            <div className="h-4 bg-gray-100 rounded w-32 mb-2.5" />
            <div className="h-3 bg-gray-100 rounded w-24" />
          </div>
        </div>
        <div className="h-7 w-28 bg-gray-100 rounded-lg" />
      </div>

      {/* Pills */}
      <div className="px-6 py-4 flex flex-wrap gap-2 border-b border-gray-50">
        <div className="h-6 w-32 bg-gray-100 rounded-full" />
        <div className="h-6 w-24 bg-gray-100 rounded-full" />
        <div className="h-6 w-28 bg-gray-100 rounded-full" />
      </div>

      {/* Description */}
      <div className="px-6 py-5 space-y-3">
        <div className="h-3.5 bg-gray-100 rounded w-full" />
        <div className="h-3.5 bg-gray-100 rounded w-full" />
        <div className="h-3.5 bg-gray-100 rounded w-4/5" />
      </div>

      {/* Image placeholder */}
      <div className="w-full h-72 bg-gray-50" />

      {/* Action bar */}
      <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/30">
        <div className="flex gap-4">
          <div className="h-8 w-20 bg-gray-100 rounded-lg" />
          <div className="h-8 w-24 bg-gray-100 rounded-lg" />
          <div className="h-8 w-20 bg-gray-100 rounded-lg" />
        </div>
        <div className="h-10 w-32 bg-gray-100 rounded-lg" />
      </div>
    </div>
  );
}
