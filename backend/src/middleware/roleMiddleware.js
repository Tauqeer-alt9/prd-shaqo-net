// Role mapping helpers
// 1: Super Admin
// 2: Staff
// 3: Employer
// 4: Candidate

exports.checkRole = (allowedRoleIds) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Unauthorized. Authentication credentials not found.' });
        }

        const userRoleId = parseInt(req.user.role_id, 10);
        if (!allowedRoleIds.includes(userRoleId)) {
            return res.status(403).json({ 
                message: 'Access Denied. You do not have the required dashboard role permissions.' 
            });
        }

        next();
    };
};

// Shorthand helpers for direct router usage
exports.isSuperAdmin = exports.checkRole([1]);
exports.isStaffOrAbove = exports.checkRole([1, 2]);
exports.isEmployerOrAbove = exports.checkRole([1, 2, 3]);
exports.isCandidate = exports.checkRole([4]);
exports.isMarketplaceAdminOrAbove = exports.checkRole([1, 5]);
