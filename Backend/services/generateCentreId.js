import codes from './stateDistrictCodes.json' with { type: "json" };
import User from '../models/user.js';

export async function generateCentreId(state, district, number = null, packageName) {
    if (!packageName || packageName === "") throw new Error("Give package");

    const stateInfo = codes[state];
    if (!stateInfo) throw new Error("Invalid state");
    const stateCode = stateInfo.code;

    const districtCode = stateInfo.districts[district];
    if (!districtCode) throw new Error("Invalid district");

    // Prefix for display
    let prefix = `${stateCode}/${districtCode}`;
    if (packageName === "digimitram") prefix += "/DM";
    else if (packageName === "digigramam") prefix += "/DG";
    // emitram stays as KL/KN

    let nextNumber;

    if (number !== null) {
        nextNumber = number;
    } else {
        // Find last user with the same package only
        const packageSuffix = packageName === "digimitram" ? "DM" : packageName === "digigramam" ? "DG" : null;

        const regex = packageSuffix ? new RegExp(`/${packageSuffix}/\\d+$`) : new RegExp(`^[A-Z]{2}/[A-Z]{2}/\\d+$`);

        const lastUser = await User.aggregate([
            { $match: { centre_id: { $regex: regex } } },
            {
                $project: {
                    num: {
                        $toInt: { $arrayElemAt: [{ $split: ["$centre_id", "/"] }, -1] }
                    }
                }
            },
            { $sort: { num: -1 } },
            { $limit: 1 }
        ]);

        if (lastUser.length > 0) {
            nextNumber = lastUser[0].num + 1;
        } else {
            nextNumber = 3000;
        }
    }

    return `${prefix}/${nextNumber}`;
}
