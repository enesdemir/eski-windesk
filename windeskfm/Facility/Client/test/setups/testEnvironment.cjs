"use strict";
const ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};
const { TextEncoder, TextDecoder } = require("util");
const { default: $JSDOMEnvironment, TestEnvironment } = require("jest-environment-jsdom");
// const jsdom = require("jsdom");
// const { JSDOM } = jsdom;

Object.defineProperty(exports, "__esModule", {
  value: true,
});

class JSDOMEnvironment extends $JSDOMEnvironment {
  constructor(...args) {
    const { global } = super(...args);
    if (!global.TextEncoder) global.TextEncoder = TextEncoder;
    if (!global.TextDecoder) global.TextDecoder = TextDecoder;
    if (!global.Uint8Array) global.Uint8Array = Uint8Array;
    const { JSDOM } = require("jsdom");
    const dom = new JSDOM();
    global.document = dom.window.document;
    global.window = dom.window;
    global.HTMLIFrameElement = dom.window.HTMLIFrameElement; // Needed for testing-library
    global.ResizeObserver = ResizeObserver;
  }
}

exports.default = JSDOMEnvironment;
exports.TestEnvironment = TestEnvironment === $JSDOMEnvironment ? JSDOMEnvironment : TestEnvironment;
