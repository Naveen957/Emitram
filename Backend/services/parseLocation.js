export function extractLatLng(url) {
  try {
    // Case 1: ?q=lat,lng
    const qMatch = url.match(/[?&]q=(-?\d+(\.\d+)?),(-?\d+(\.\d+)?)/);
    if (qMatch) {
      return { lat: qMatch[1], lng: qMatch[3] };
    }

    // Case 2: @lat,lng
    const atMatch = url.match(/@(-?\d+(\.\d+)?),(-?\d+(\.\d+)?)/);
    if (atMatch) {
      return { lat: atMatch[1], lng: atMatch[3] };
    }

    return null;
  } catch (err) {
    return null;
  }
}
