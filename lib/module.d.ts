// iterate.flatten calls iterate with the CommonJS module as this. The Node.js typings that
// declared module cannot be used: their current versions need a newer TypeScript than the
// one that builds 1.x, so the published code stays the same.
declare const module: { exports: object };
