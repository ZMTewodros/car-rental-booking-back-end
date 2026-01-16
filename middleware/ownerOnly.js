// middleware/ownerOnly.js
export function ownerOnly(req, res, next) {
  if (!req.user || req.user.role !== 'owner') {
    return res.status(403).json({
      success: false,
      message: "Only owners can access this resource"
    });
  }
  next();
}