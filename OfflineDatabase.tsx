import axios from "axios";
import SQLite from "react-native-sqlite-storage";

const db = SQLite.openDatabase({ name: "OfflineDatabase.db", location: "default" });

// export const createTable = () => {
//   db.transaction((tx) => {
//     tx.executeSql(
//       `CREATE TABLE IF NOT EXISTS ScreenTime (
//         Id INTEGER PRIMARY KEY, 
//         ObjId INTEGER UNIQUE,
//         date TEXT NOT NULL, 
//         mrId TEXT NOT NULL, 
//         mrName TEXT NOT NULL, 
//         updatedTimeSpentInSeconds INTEGER NOT NULL DEFAULT 0
//         startTime TEXT NOT NULL DEFAULT '', 
//         endTime TEXT NOT NULL DEFAULT ''
//       );`,
//       [],
//       () => console.log("✅ Table created successfully"),
//       (_, error) => console.error("❌ Table creation error:", error)
//     );
//   });
// };
export const createTable = () => {
  db.transaction((tx) => {
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS ScreenTime (
        Id INTEGER PRIMARY KEY AUTOINCREMENT, 
        ObjId TEXT NOT NULL, 
        date TEXT NOT NULL, 
        mrId TEXT NOT NULL, 
        mrName TEXT NOT NULL, 
        startTime TEXT NOT NULL, 
        endTime TEXT DEFAULT NULL,
        updatedTimeSpentInSeconds INTEGER NOT NULL DEFAULT 0,
        companyName TEXT NOT NULL
      );`,
      [],
      () => console.log("✅ Table created successfully"),
      (_, error) => console.error("❌ Table creation error:", error.message || error)
    );
  });
};

// Function to get the current time in HH:mm format
const getCurrentTime = () => {
  const now = new Date();
  return now.getHours().toString().padStart(2, "0") + ":" + now.getMinutes().toString().padStart(2, "0");
};

// export const saveScreenTime = async (ObjId, date, mrId, mrName, timeSpent) => {
//   return new Promise((resolve, reject) => {
//     db.transaction(tx => {
//       tx.executeSql(
//         'SELECT updatedTimeSpentInSeconds FROM ScreenTime WHERE date = ? AND mrId = ?;',
//         [date, mrId],
//         (_, results) => {
//           let currentTimeSpentInSeconds = 0;

//           if (results.rows.length > 0) {
//             currentTimeSpentInSeconds = results.rows.item(0).updatedTimeSpentInSeconds;
//           }

//           const updatedTimeSpentInSeconds = timeSpent;

//           if (results.rows.length > 0) {
//             // Update existing record
//             tx.executeSql(
//               'UPDATE ScreenTime SET updatedTimeSpentInSeconds = ? WHERE date = ? AND mrId = ?;',
//               [updatedTimeSpentInSeconds, date, mrId],
//               () => resolve(),
//               (_, error) => reject(error)
//             );
//           } else {
//             // Insert new record
//             tx.executeSql(
//               'INSERT INTO ScreenTime (ObjId, date, mrId, mrName, updatedTimeSpentInSeconds) VALUES (?, ?, ?, ?, ?);',
//               [ObjId, date, mrId, mrName, updatedTimeSpentInSeconds],
//               () => resolve(),
//               (_, error) => reject(error)
//             );
//           }
//         }
//       );
//     });
//   });
// };

// Function to save screen time with start and end times

// Function to save a new session when user starts
export const saveScreenTime = async (ObjId, date, mrId, mrName, companyName) => {
  return new Promise((resolve, reject) => {
    const startTime = getCurrentTime(); // Get current time as session start time
    db.transaction((tx) => {
      tx.executeSql(
        `INSERT INTO ScreenTime (ObjId, date, mrId, mrName, startTime,companyName) VALUES (?, ?, ?, ?, ?,?);`,
        [ObjId, date, mrId, mrName, startTime, companyName],
        () => resolve(),
        (_, error) => reject(error)
      );
    });
  });
};

export const updateEndTime = async (mrId, objId, endTime) => {
  if (!db) {
    console.error("❌ Database is not initialized");
    return;
  }

  if (!mrId || !objId) {
    console.error("❌ updateEndTime Error: Missing mrId or objId");
    return;
  }

  console.log(`🔍 Attempting to update endTime for mrId: ${mrId}, objId: ${objId}, endTime: ${endTime}`);

  db.transaction((tx) => {
    // First find the record to update
    tx.executeSql(
      `SELECT Id FROM ScreenTime 
       WHERE mrId = ? AND ObjId = ? 
       AND (endTime IS NULL OR endTime = '') 
       ORDER BY Id DESC 
       LIMIT 1;`,
      [mrId, String(objId)],
      (_, result) => {
        if (result.rows.length > 0) {
          const recordId = result.rows.item(0).Id;
          console.log("✅ Record found before update, ID:", recordId);
          
          // Now update by specific ID
          tx.executeSql(
            `UPDATE ScreenTime 
             SET endTime = ? 
             WHERE Id = ?;`,
            [endTime, recordId],
            (_, updateResult) => {
              if (updateResult.rowsAffected > 0) {
                console.log(`✅ endTime updated successfully for ID: ${recordId}`);
              } else {
                console.warn("⚠️ Update failed - no rows affected");
              }
            },
            (_, error) => console.error("❌ SQL Update Error:", error)
          );
        } else {
          console.warn("⚠️ No matching record found with NULL endTime");
        }
      },
      (_, error) => console.error("❌ Error fetching records:", error)
    );
  });
};






export const getScreenTime = (callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM ScreenTime;",
      [],
      (_, results) => {
        let rows = [];
        for (let i = 0; i < results.rows.length; i++) {
          rows.push(results.rows.item(i));
        }
        callback(rows);
      },
      (_, error) => console.error("❌ Error fetching screen time:", error)
    );
  });
};



// Helper function to format seconds into HH:mm:ss
const formatTime = (seconds) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};
export const deleteDatabase = (callback) => {
  db.transaction((tx) => {
    // Step 1: Delete ALL records first
    tx.executeSql("DELETE FROM ScreenTime;", [],
      () => {
        console.log("🗑 All records deleted");

        // Step 2: Drop the table
        tx.executeSql("DROP TABLE IF EXISTS ScreenTime;", [],
          () => {
            console.log("🗑 Table dropped");

            // Step 3: Recreate the table immediately
            createTable();

            callback();
          },
          (_, error) => console.error("❌ Error dropping table:", error)
        );
      },
      (_, error) => console.error("❌ Error deleting records:", error)
    );
  });
};





// export const syncOldDataAndDelete = async () => {
//   try {
//     // Fetch all data from the ScreenTime table
//     let allData = await new Promise((resolve, reject) => {
//       db.transaction((tx) => {
//         tx.executeSql(
//           "SELECT * FROM ScreenTime;", // Fetch all records
//           [],
//           (_, results) => {
//             let data = [];
//             for (let i = 0; i < results.rows.length; i++) {
//               data.push(results.rows.item(i));
//             }
//             resolve(data);
//           },
//           (_, error) => reject(error)
//         );
//       });
//     });

//     // If there is data to sync
//     if (allData.length > 0) {
//       console.log("🔄 Syncing data:", allData);
//       // Send data to the API
//       await axios.post("https://dev.admin.rxpl.digilateral.com/api/postUserTrackReportEachDay", allData);

//       // If sync is successful, delete all data from the table
//       db.transaction((tx) => {
//         tx.executeSql(
//           "DELETE FROM ScreenTime;",
//           [],
//           () => console.log("✅ All data synced & deleted."),
//           (_, error) => console.error("❌ Error deleting data:", error)
//         );
//       });
//     } else {
//       console.log("✅ No data to sync.");
//     }
//   } catch (error) {
//     console.error("❌ Error syncing data:", error);
//   }
// };

export const syncOldDataAndDelete = async () => {
  const today = new Date().toISOString().split('T')[0]; // Get today's date

  try {
    let oldData = await new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          "SELECT * FROM ScreenTime WHERE date < ?;",
          [today],
          (_, results) => {
            let data = [];
            for (let i = 0; i < results.rows.length; i++) {
              data.push(results.rows.item(i));
            }
            resolve(data);
          },
          (_, error) => reject(error)
        );
      });
    });


    if (oldData.length > 0) {
      await axios.post("https://dev.admin.rxpl.digilateral.com/api/postUserTrackReportEachDay", oldData);

      db.transaction((tx) => {
        tx.executeSql(
          "DELETE FROM ScreenTime WHERE date < ?;",
          [today],
          () => console.log("✅ Old data synced & deleted."),
          (_, error) => console.error("❌ Error deleting old data:", error)
        );
      });
    }
  } catch (error) {
    console.error("❌ Error syncing old data:", error);
  }
};