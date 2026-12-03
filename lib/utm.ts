// A beérkező link utm_source-a (pl. polymaind) forráscímkének: csak kisbetű, szám, pont, kötőjel, aláhúzás.
export const utmTag = (v: unknown) => String(v ?? '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 30);
