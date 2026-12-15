const crypto = require('crypto');

module.exports = class TopGGWebhook {
  static verify(req, secret) {
    if (!secret || !Buffer.isBuffer(req.rawBody)) {
      return false;
    }

    const signatureHeader = req.headers['x-topgg-signature'];

    if (typeof signatureHeader !== 'string') return false;

    const parts = Object.fromEntries(
      signatureHeader.split(',').map((part) => {
        const separator = part.indexOf('=');

        if (separator === -1) return ['', ''];

        return [
          part.slice(0, separator).trim(),
          part.slice(separator + 1).trim(),
        ];
      })
    );

    const { t: timestamp, v1: signature } = parts;

    if (!timestamp || !/^[0-9]+$/.test(timestamp)) return false;

    if (!signature || !/^[a-f0-9]{64}$/i.test(signature)) return false;

    const now = Math.floor(Date.now() / 1000);
    const requestTime = Number(timestamp);

    // Reject requests older than 5 minutes or too far in the future
    if (!Number.isSafeInteger(requestTime) || Math.abs(now - requestTime) > 300) {
      return false;
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${timestamp}.${req.rawBody.toString('utf8')}`)
      .digest();

    const received = Buffer.from(signature, 'hex');

    if (expected.length !== received.length) {
      return false;
    }

    return crypto.timingSafeEqual(expected, received);
  }
};
