function authorize(roles) {
  return (req, res, next) => {
    if (req.user.role === 'admin') return next(); // admin can do anything
    if (!roles.includes(req.user.role)) return res.sendStatus(403);
    next();
  };
}
module.exports = { authorize };
