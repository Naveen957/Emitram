import Staff from "../models/staff.js";

export async function generateStaffId() {
    // Find the latest staff ordered by staffId descending (based on numeric part)
    const lastStaff = await Staff.findOne().sort({ staffId: -1 });

    let newIdNumber = 1001; // default starting number
    if (lastStaff && lastStaff.staffId) {
        // Extract number from staffId (e.g., "ESTA1001" -> 1001)
        const match = lastStaff.staffId.match(/ESTA(\d+)/);
        if (match) {
            newIdNumber = parseInt(match[1], 10) + 1;
        }
    }

    const newStaffId = `ESTA${newIdNumber}`;
    return newStaffId;
}
