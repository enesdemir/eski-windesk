module.exports = {
    "verbose": true,
    "moduleFileExtensions": [
        "js", "jsx", "ts", "tsx"
    ],
    "moduleDirectories": [
        "node_modules", "src"
    ],
    "testEnvironment": "./test/setups/testEnvironment.cjs",
    // "testEnvironment": "jsdom",
    "moduleNameMapper": {
        "\\.(css|less|scss)$": "identity-obj-proxy",
        "react-i18next": "<rootDir>/test/mocks/reacti18nextMock.ts",
        "@env": "<rootDir>/src/config.ts"
    },
    "transformIgnorePatterns": ["<rootDir>/node_modules/node_modules/(?!(uuid|dmn-js)/)"],
    "setupFiles": ['dotenv/config'],


    "transform": {
        "^.+\\.(ts|tsx)$": "ts-jest",
        "^.+\\.(js|jsx)$": "babel-jest",
        "\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|mp3|woff|woff2|mp4|webm|wav|m4a|aac|oga)$": "<rootDir>/test/mocks/mockStaticFiles.js"
    }
}
