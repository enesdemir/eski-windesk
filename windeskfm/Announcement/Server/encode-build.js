const gulp = require('gulp');
const javascriptObfuscator = require('javascript-obfuscator');
const through2 = require('through2');
const path = require('path');

gulp.task('obfuscate', () => {
  return gulp
    .src([
      'dist/**/*.service.js',
      'dist/**/services/*.service.js',
      'dist/**/service/*.service.js',
      'dist/**/*.repository.js',
      'dist/**/repositories/*.repository.js',
      'dist/**/repository/*.repository.js',
    ]) // Adjust the source files as needed
    .pipe(
      through2.obj(function (file, _, cb) {
        console.log(file.path);
        if (file.isBuffer()) {
          const obfuscatedContent = javascriptObfuscator
            .obfuscate(file.contents.toString(), {
              compact: true,
              controlFlowFlattening: true,
              controlFlowFlatteningThreshold: 0.75,
              deadCodeInjection: true,
              deadCodeInjectionThreshold: 0.4,
              disableConsoleOutput: true,
              identifierNamesGenerator: 'hexadecimal',
              numbersToExpressions: true,
              selfDefending: true,
              splitStrings: true,
              splitStringsChunkLength: 10,
              stringArray: true,
              stringArrayCallsTransform: true,
              stringArrayEncoding: ['rc4'],
              stringArrayIndexShift: true,
              stringArrayWrappersCount: 2,
              stringArrayWrappersChainedCalls: true,
              stringArrayThreshold: 0.75,
              simplify: true,
              unicodeEscapeSequence: false,
            })
            .getObfuscatedCode();

          file.contents = Buffer.from(obfuscatedContent);
        }
        cb(null, file);
      }),
    )
    .pipe(
      gulp.dest((file) => {
        return path.dirname(file.base + '/dist');
      }),
    );
});

gulp.task('copy-graphql', () => {
  return gulp
    .src(['**/*.gql', '**/*.graphql', '!node_modules/**', '!dist/**'], { base: './src' })
    .pipe(
      through2.obj(function (file, _, cb) {
        console.log(file);
        cb(null, file);
      }),
    )
    .pipe(gulp.dest('dist'));
});

gulp.task('copy-config', () => {
  return gulp
    .src(['.gitignore', 'package.json', 'package-lock.json', 'Dockerfile'], { base: '.' })
    .pipe(
      through2.obj(function (file, _, cb) {
        console.log(file);
        cb(null, file);
      }),
    )
    .pipe(gulp.dest('dist'));
});

gulp.task('default', gulp.series('obfuscate', 'copy-graphql', 'copy-config'));
