const passport = require('passport');
const mongoose = require('mongoose');
const User = mongoose.model('User');

const register = async (req, res) => {
  if (!req.body.name || !req.body.email || !req.body.password) {
    return res.status(400).json({ message: 'All fields required' });
  }

  const user = new User();
  user.name = req.body.name;
  user.email = req.body.email;
  user.setPassword(req.body.password);

  try {
    await user.save();
    const token = user.generateJwt();
    return res.status(200).json({ token });
  } catch (err) {
    return res.status(404).json(err);
  }
};

const login = (req, res) => {
    if (!req.body.email || !req.body.password) {
        return res.status(400).json({ message: 'All fields required' });
    }

    passport.authenticate('local', (err, user, info) => {
        if (err) {
            console.error('로그인 인증 오류:', err);
            return res.status(500).json({
                message: err.message
            });
        }

        if (!user) {
            return res.status(401).json(info);
        }

        const token = user.generateJwt();
        return res.status(200).json({ token });

    })(req, res);
};

module.exports = {
  register,
  login
};