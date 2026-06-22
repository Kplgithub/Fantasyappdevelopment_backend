const redis = require("redis");

const redisClient = redis.createClient(
    6379,
    "127.0.0.1"
);

redisClient.on("connect", () => {
    console.log("Redis Connected Successfully");
});

redisClient.on("error", (err) => {
    console.log("Redis Error:", err);
});

// Get Data
function getkeydata(key) {
    return new Promise((resolve, reject) => {
        redisClient.get(key, (err, data) => {
            if (err) {
                reject(err);
            } else {
                resolve(data ? JSON.parse(data) : null);
            }
        });
    });
}

// Set Data
function setkeydata(key, data, timing) {
    return new Promise((resolve, reject) => {
        redisClient.setex(
            key,
            timing,
            JSON.stringify(data),
            (err, reply) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(reply);
                }
            }
        );
    });
}

// Delete Single Key
function deletedata(key) {
    return new Promise((resolve, reject) => {
        redisClient.del(key, (err, reply) => {
            if (err) {
                reject(err);
            } else {
                resolve(reply);
            }
        });
    });
}

// Flush Entire Redis
function flushAll() {
    return new Promise((resolve, reject) => {
        redisClient.flushall((err, reply) => {
            if (err) {
                reject(err);
            } else {
                resolve(reply);
            }
        });
    });
}

module.exports = {
    getkeydata,
    setkeydata,
    deletedata,
    flushAll
};