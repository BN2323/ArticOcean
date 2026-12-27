const crypto = require("node:crypto");
const { Op, literal } = require("sequelize");
const { sequelize, User, EmailCode } = require("../models");
const config = require("../config/config");
const { sendMail } = require("./mail");

const MINUTE = 60 * 1000;
const VALID_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const MAX_PER_HOUR = 5;

const SUBJECTS = { reset: "Reset your ArticOcean password", verify: "Confirm your ArticOcean email" };

// Only a million codes exist, so a plain hash could be reversed. This one also needs the server's secret.
const hash = (userId, purpose, code) =>
  crypto.createHmac("sha256", config.JWT_SECRET).update(`${userId}:${purpose}:${code}`).digest("hex");

const createCode = (userId, purpose) =>
  sequelize.transaction(async (transaction) => {
    // Locks the user, so requests sent at the same moment cannot pass the limits together.
    await User.findByPk(userId, { attributes: ["id"], lock: transaction.LOCK.UPDATE, transaction });
    const now = Date.now();
    const where = { userId, purpose };
    await EmailCode.destroy({ where: { ...where, createdAt: { [Op.lt]: new Date(now - 60 * MINUTE) } }, transaction });
    const recent = await EmailCode.findAll({ where, order: [["id", "DESC"]], transaction });
    if (recent.length >= MAX_PER_HOUR || recent[0]?.createdAt > now - MINUTE) return null;

    const code = String(crypto.randomInt(1_000_000)).padStart(6, "0");
    await EmailCode.update({ expiresAt: new Date(now) }, { where, transaction });
    await EmailCode.create(
      { ...where, codeHash: hash(userId, purpose, code), expiresAt: new Date(now + VALID_MINUTES * MINUTE) },
      { transaction }
    );
    return code;
  });

// Returns false when the user asked too often.
const sendCode = async (user, purpose) => {
  const code = await createCode(user.id, purpose);
  if (!code) return false;
  await sendMail({
    to: user.email,
    subject: SUBJECTS[purpose],
    text: `Your code is ${code}\n\nIt works once, for ${VALID_MINUTES} minutes. Never share it.\nIf you didn't ask for it, you can ignore this email.`,
  });
  return true;
};

const useCode = async (userId, purpose, code) => {
  const active = { expiresAt: { [Op.gt]: new Date() } };
  const latest = await EmailCode.findOne({ where: { userId, purpose, ...active }, order: [["id", "DESC"]] });
  if (!latest) return false;

  // Counted before comparing, so many guesses at once still get only 5 tries.
  const [counted] = await EmailCode.update(
    { attempts: literal('"attempts" + 1') },
    { where: { id: latest.id, attempts: { [Op.lt]: MAX_ATTEMPTS } } }
  );
  const matches = crypto.timingSafeEqual(Buffer.from(latest.codeHash), Buffer.from(hash(userId, purpose, code)));
  if (!counted || !matches) return false;

  const [used] = await EmailCode.update({ expiresAt: new Date() }, { where: { id: latest.id, ...active } });
  return used === 1;
};

module.exports = { sendCode, useCode };
