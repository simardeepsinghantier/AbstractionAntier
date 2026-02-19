import 'react-native-get-random-values';
import 'node-libs-react-native/globals';
import { Readable } from 'stream-browserify';

// Polyfill ReadableStream
if (typeof global.ReadableStream === 'undefined') {
  global.ReadableStream = Readable;
}
