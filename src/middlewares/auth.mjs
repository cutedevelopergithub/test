export const checkAuth = (role) => {
    return (req, res, next) => {
        if (req.session && req.session.user) {
            // If a role is specified, check if the user has the required role
            if (role && req.session.user.role !== role) {
                return res.status(403).render('403', {
                    title: 'Forbidden',
                    message: 'You do not have access to this page.',
                    backUrl: '/',
                });
            }
            return next(); // Proceed to the next middleware/handler
        }
        // If no user is found in the session
        return res.redirect('/auth');
    };
};
