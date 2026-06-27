import React, { useEffect, useState } from "react";
import axios from "axios";

const EventTimeline = ({ bookings = [] }) => {
  const [timelines, setTimelines] = useState({});

  const fetchTimeline = async (bookingId) => {
    try {
      console.log("Booking ID being sent:", bookingId);
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/events/timeline/${bookingId}`,
        { withCredentials: true }
      );

      if (res.data.success) {
        setTimelines(prev => ({
          ...prev,
          [bookingId]: res.data.timeline
        }));
      }
    } catch (error) {
      console.error("Error fetching timeline:", error);
    }
  };

  const markCompleted = async (timelineId, bookingId) => {
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/events/timeline/${timelineId}`,
        {},
        { withCredentials: true }
      );

      fetchTimeline(bookingId); // refresh timeline
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  useEffect(() => {
    bookings.forEach(event => {
      if (event._id && !timelines[event._id]) {
        fetchTimeline(event._id);
      }
    });
  }, [bookings]);

  if (!bookings.length) {
    return (
      <div className="bg-white rounded-lg p-10 text-center shadow">
        <h2 className="text-lg font-semibold text-gray-800">
          No Events Yet
        </h2>
        <p className="text-gray-500 mt-2">
          Your event timelines will appear once you book an event.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {bookings.map(event => {
        const timeline = timelines[event._id] || [];

        const allCompleted =
          timeline.length > 0 &&
          timeline.every(step => step.status === "completed");

        return (
          <div
            key={event._id}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-100"
          >
            {/* Event Header */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800">
                {event.eventType || "Event"}
              </h3>
              <p className="text-sm text-gray-500">
                Event Date: {new Date(event.eventDate).toDateString()}
              </p>
            </div>

            {/* Timeline */}
            <div className="relative border-l-2 border-blue-300 pl-8 space-y-8">
              {timeline.map((step) => {
                const isCompleted = step.status === "completed";
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                const due = new Date(step.dueDate);
                due.setHours(0, 0, 0, 0);

                const tomorrow = new Date(today);
                tomorrow.setDate(today.getDate() + 1);

                const isDueTomorrow =
                  due.getTime() === tomorrow.getTime() &&
                  step.status === "pending";
                const diffTime = due.getTime() - today.getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                let countdownText = "";
                let countdownColor = "";

                if (step.status !== "completed") {
                  if (diffDays > 1) {
                    countdownText = `⏳ ${diffDays} days left`;
                    countdownColor = "text-blue-600";
                  } else if (diffDays === 1) {
                    countdownText = "🔔 1 day left";
                    countdownColor = "text-orange-500";
                  } else if (diffDays === 0) {
                    countdownText = "⚡ Due today";
                    countdownColor = "text-yellow-600";
                  } else if (diffDays < 0) {
                    countdownText = `❗ Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? "s" : ""}`;
                    countdownColor = "text-red-600";
                  }
                }

                return (
                  <div key={step._id} className="relative cursor-pointer" onClick={() => markCompleted(step._id, event._id)}>
                    <span
                      className={`absolute -left-[11px] top-1 w-5 h-5 rounded-full flex items-center justify-center ${isCompleted
                          ? "bg-[#0B71B9] text-white"
                          : diffDays < 0
                            ? "bg-red-500 text-white"
                            : "bg-white border-2 border-blue-400"
                        }`}
                    >
                      {isCompleted && <span className="text-xs">✓</span>}
                    </span>

                    <div className="pl-4">
                      <p className="font-medium text-gray-800">
                        {step.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(step.dueDate).toLocaleDateString("en-IN")}
                      </p>
                      {countdownText && (
                        <p className={`text-xs font-medium mt-1 ${countdownColor}`}>
                          {countdownText}
                        </p>
                      )}
                      {isDueTomorrow && (
                        <p className="text-xs text-orange-600 font-medium mt-1">
                          🔔 Due Tomorrow
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {allCompleted && (
              <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-700 font-semibold text-sm">
                  This event has been successfully completed.
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default EventTimeline;