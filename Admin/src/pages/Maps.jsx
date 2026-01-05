import React, { useEffect, useState, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "../api/axios"
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Default marker icon
const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function UserMap() {
  const [locations, setLocations] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); // ✅ search state

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await api.get("/user/getAllLocation",);

        const data = response.data;

        if (data.success && Array.isArray(data.locations)) {
          setLocations(data.locations);
        } else {
          console.error("API returned unexpected data:", data);
        }
      } catch (err) {
        toast.error(err.response?.data?.message || err.message);
      }
    };

    fetchLocations();
  }, []);

  // ✅ Filter locations by mobile OR centre_id
  const filteredLocations = useMemo(() => {
    if (!searchTerm.trim()) return locations;

    return locations.filter((user) => {
      const mobileMatch = user.mobile?.toString().includes(searchTerm);
      const centreMatch = user.centre_id?.toString().includes(searchTerm);
      return mobileMatch || centreMatch;
    });
  }, [locations, searchTerm]);

  // ✅ Compute map center: if searching, center on first matching user
  const getMapCenter = () => {
    if (filteredLocations.length > 0 && searchTerm.trim()) {
      const u = filteredLocations[0];
      return [
        parseFloat(u.location_link.lat),
        parseFloat(u.location_link.lng),
      ];
    }
    return [10.85, 76.27]; // default: Kerala center
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column", // keep search bar above map
        alignItems: "center",
        marginTop: "20px",
      }}
    >
      {/* ✅ Search bar */}
      <div style={{ marginBottom: "10px" }}>
        <input
          type="text"
          placeholder="Search Franchise by Mobile or Centre ID"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: "8px 12px",
            width: "300px",
            border: "1px solid #ccc",
            borderRadius: "8px",
          }}
        />
      </div>

      {/* ✅ Map Section */}
      <MapContainer
        key={`${getMapCenter().join(",")}-${searchTerm}`} // forces re-center
        center={getMapCenter()}
        zoom={searchTerm && filteredLocations.length > 0 ? 13 : 7}
        style={{
          height: "400px",
          width: "80%",
          maxWidth: "900px",
          borderRadius: "12px",
          overflow: "hidden",
        }}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
        />

        {/* ✅ Display filtered search results */}
        {filteredLocations.map((user, index) => {
          if (user.location_link?.lat && user.location_link?.lng) {
            return (
              <Marker
                key={index}
                position={[
                  parseFloat(user.location_link.lat),
                  parseFloat(user.location_link.lng),
                ]}
              >
                <Popup>
                  <strong>{user.name}</strong> <br />
                  {user.mobile} <br />
                </Popup>
              </Marker>
            );
          }
          return null;
        })}
      </MapContainer>

      {/* ✅ Show a small results summary */}
      {searchTerm && (
        <div style={{ marginTop: "10px", fontSize: "14px", color: "#374151" }}>
          Found {filteredLocations.length} user(s) matching "{searchTerm}"
        </div>
      )}
    </div>
  );
}

export default UserMap;