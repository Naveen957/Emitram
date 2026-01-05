import { useEffect, useState } from "react";
import api from "../../user/api/axios";
import { Loading1 } from "../../user/utils/Constants";
import { Bell, Trash2, CheckCheck, Gift, TriangleAlert, Settings } from "lucide-react";


function Notifications({ userId }) {
  const [loading, setLoading] = useState(true);
  const [cleared, setCleared] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const storedUserId = userId || localStorage.getItem("userId");
        if (!storedUserId) {
          console.error("No userId found!");
          setNotifications([]);
          setLoading(false);
          return;
        }

        const res = await api.get(
          `/notification/notifications/${storedUserId}`
        );

        if (res.data.success) {
          console.log("Fetched notifications:", res.data.messages);
          setNotifications(res.data.messages || []);
        } else {
          console.log(res.data.message);
          setNotifications([]);
        }
      } catch (err) {
        if (err.response && err.response.status === 404) {
          console.log("No notifications found for this user");
        } else {
          console.error("Error fetching notifications:", err);
        }
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [userId]);

  // 🔹 Mark notifications as read

  const markAllRead = async () => {
    const userId = localStorage.getItem("userId")
    try {
      // Send an empty object since your backend reads req.body?.type
      const response = await api.patch(
        `/notification/notifications/${userId}/mark-all-read`,

      );

      if (response.data.success) {
        // update frontend state too
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, isRead: true }))
        );
      }
    } catch (error) {
      console.error("❌ Error marking notifications:", error);
    }
  };


  const clearAll = () => {
    setNotifications([]);
    setCleared(true);
  };
  if (loading) return <div className="w-full flex justify-center items-center">
    <Loading1 />
  </div>;


  const renderIcon = (type) => {
    if (!type) return <Settings className="w-6 h-6 ml-5 mt-2 text-blue-500" />; // default

    const t = type.trim().toLowerCase();

    if (t === "promotion") {
      return <Gift className="w-6 h-6 ml-5 mt-2 text-yellow-600" />;
    }

    if (t === "services" || t === "service" || t === "system") {
      return <TriangleAlert className="w-6 h-6 ml-5 mt-2 text-red-500" />;
    }

    // 🔹 Default fallback (any other type)
    return <Settings className="w-6 h-6 ml-5 mt-2 text-blue-500" />;
  };


  // Clear all notifications API call
  const clearAllNotifications = async () => {
    try {
      const userId = localStorage.getItem("userId")
      const res = await api.delete(
        `/notification/notifications/${userId}/clear-all`
      );

      if (res.data.success) {
        setNotifications([]); // ✅ instantly clear state
        console.log(res.data.message);
      } else {
        console.log(res.data.message);
      }
    } catch (error) {
      console.error("Error clearing notifications:", error);
    }
  };
  return (
    <div className="bg-gray-50 pt-5">
      <div className="w-full max-w-6xl  bg-white rounded-xl shadow p-6 mx-auto">
        {/* Header */}
        <div className="flex flex-col gap-2 max-w-5xl p-4 border-b-2 border-[#a8cac2] mx-auto sm:ml-10">
          <div className="flex flex-col sm:flex-row sm:items-center mt-8 gap-3">
            <Bell className="w-10 h-10 text-[#19A684]" />
            <h2 className="text-3xl font-semibold">Notifications</h2>
            {notifications.filter((n) => !n.isRead).length > 0 && (
              <span className="text-sm font-medium bg-[#19A684] text-white px-3 py-0.5 rounded-full mt-2 sm:mt-0 sm:ml-2">
                {notifications.filter((n) => !n.isRead).length} new
              </span>
            )}
          </div>
          <p className="text-gray-500 text-sm mt-2 sm:mt-1 sm:ml-0">
            Stay updated with important announcements and system updates
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-4 mr-10">
          {notifications.length > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 border rounded-md hover:text-gray-500 hover:border-gray-400 shadow-sm hover:shadow-md transition"
            >
              <CheckCheck className="w-4 h-4" /> Mark all as read
            </button>
          )}
          <button
            onClick={clearAllNotifications}
            className="flex items-center gap-1 px-3 py-1 text-sm text-red-600 border border-red-300 rounded-md shadow-sm hover:shadow-md transition"
          >
            <Trash2 className="w-4 h-4" /> Clear all
          </button>
        </div>
        {/* Notifications List */}
        {notifications.length > 0 && !cleared ? (
          // Sort: unread first, then newest first
          [...notifications]
            .sort((a, b) => {
              if (!a.isRead && b.isRead) return -1; // a unread, b read => a first
              if (a.isRead && !b.isRead) return 1;  // a read, b unread => b first
              return new Date(b.createdAt) - new Date(a.createdAt); // newest first
            })
            .map((msg, i) => (
              <div
                key={i}
                onClick={async () => {
                  try {
                    const userId = localStorage.getItem("userId");
                    const res = await api.patch(
                      `/notification/notifications/${userId}/mark-read/${msg.message?._id}`
                    );
                    if (res.data.success) {
                      setNotifications((prev) =>
                        prev.map((n) =>
                          n._id === msg._id ? { ...n, isRead: true } : n
                        )
                      );
                    }
                  } catch (err) {
                    console.error("Error marking notification as read:", err);
                  }
                }}
                className="max-w-5xl mx-auto bg-[#f5f5f5] border-l-5 border-t-1 border-r-1 border-b-1 border-l-[#19A684] border-[#9b9898] rounded-xl shadow-sm p-3 m-5 flex flex-col sm:flex-row items-start gap-4 hover:shadow-md transition"
              >
                {/* Left Image */}
                {msg.message?.image && (
                  <img
                    src={msg.message?.image}
                    alt="Notification"
                    className="w-90 h-50 sm:w-90 sm:h-50  max-w-[360px]object-cover m-2 rounded-md"
                  />
                )}
                {/* Specific Icon */}
                <div className="flex w-12 h-12">{renderIcon(msg.message?.notifitcationtype)}</div>

                {/* Right Content */}
                <div className="flex-2 w-full">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-bold text-gray-600 text-lg">
                      {msg.message?.title || "New Notification"}
                    </h3>
                    {!msg.isRead && (
                      <span className="w-2 h-2 bg-[#19A684] rounded-full"></span>
                    )}
                  </div>
                  <p className="text-mm text-gray-600 break-words">
                    {msg.message?.message || ""}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 flex-wrap">
                    <span className="px-2 py-0.5 font-bold bg-gray-200 rounded">
                      {msg.message?.notifitcationtype || "notification"}
                    </span>
                    <span className="font-medium">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "numeric",
                          hour12: true, // 12-hour format with AM/PM
                        })
                        : "Just now"}
                    </span>

                  </div>
                </div>
              </div>
            ))
        ) : (
          <p className="text-center text-gray-500 mt-5">No notifications found.</p>
        )}
      </div>
    </div>
  );
}

export default Notifications;
