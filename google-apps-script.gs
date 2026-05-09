const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    if (action === "sync_daily_usage") {
      return handleSyncDailyUsage(data);
    }

    if (action === "update_user_name") {
      return handleUpdateUserName(data);
    }

    if (action === "sync_login_info") {
      return handleSyncLoginInfo(data);
    }

    return ContentService.createTextOutput(JSON.stringify({ success: false, error: "Unknown action" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    const action = e.parameter.action;

    if (action === "get_circle_data") {
      const circleId = e.parameter.circleId;
      return handleGetCircleData(circleId);
    }

    return ContentService.createTextOutput(JSON.stringify({ success: false, error: "Unknown action or missing parameters" }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function handleSyncDailyUsage(data) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  // 1. Save Daily Total
  const dailySheet = ss.getSheetByName("DailyUsage");
  const timestamp = new Date().toISOString();
  dailySheet.appendRow([data.userId, data.date, data.totalMinutes, timestamp]);

  // 2. Save App Specific Usage
  const appSheet = ss.getSheetByName("AppUsage");
  if (data.apps && Array.isArray(data.apps)) {
    data.apps.forEach(app => {
      appSheet.appendRow([data.userId, data.date, app.name, app.category, app.durationMinutes]);
    });
  }

  // Handle CORS
  return ContentService.createTextOutput(JSON.stringify({ success: true, timestamp: timestamp }))
    .setMimeType(ContentService.MimeType.JSON);
}

function handleGetCircleData(circleId) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  // Fetch Users in Circle
  const usersSheet = ss.getSheetByName("Users");
  const usersData = usersSheet.getDataRange().getValues();
  const users = [];
  const headers = usersData[0];

  for (let i = 1; i < usersData.length; i++) {
    if (usersData[i][3] === circleId) { // Column D is CircleId
      users.push({
        id: usersData[i][0],
        name: usersData[i][1],
        email: usersData[i][2]
      });
    }
  }

  // Fetch Daily Usage for these users (simplified for last 7 days)
  const userIds = users.map(u => u.id);
  const dailySheet = ss.getSheetByName("DailyUsage");
  const dailyData = dailySheet.getDataRange().getValues();

  const usageRecords = [];
  for (let i = 1; i < dailyData.length; i++) {
    if (userIds.includes(dailyData[i][0])) {
      usageRecords.push({
        userId: dailyData[i][0],
        date: dailyData[i][1],
        totalMinutes: dailyData[i][2],
        syncTimestamp: dailyData[i][3]
      });
    }
  }

  // Fetch App Usage
  const appSheet = ss.getSheetByName("AppUsage");
  let appUsageRecords = [];
  if (appSheet) {
    const appData = appSheet.getDataRange().getValues();
    for (let i = 1; i < appData.length; i++) {
      if (userIds.includes(appData[i][0])) {
        appUsageRecords.push({
          userId: appData[i][0],
          date: appData[i][1],
          name: appData[i][2],
          category: appData[i][3],
          durationMinutes: appData[i][4]
        });
      }
    }
  }

  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    users: users,
    usage: usageRecords,
    appUsage: appUsageRecords
  })).setMimeType(ContentService.MimeType.JSON);
}

function handleUpdateUserName(data) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const usersSheet = ss.getSheetByName("Users");
  const usersData = usersSheet.getDataRange().getValues();
  let found = false;

  // 1. Update Users sheet
  for (let i = 1; i < usersData.length; i++) {
    // Match by UserId (Column A) or Email (Column C)
    if ((data.userId && usersData[i][0] === data.userId) || (data.email && usersData[i][2] === data.email)) {
      usersSheet.getRange(i + 1, 2).setValue(data.newName); // Update Column B: Name
      found = true;
      break;
    }
  }

  // 2. Also update LoginData sheet if it exists
  try {
    const loginSheet = ss.getSheetByName("LoginData");
    if (loginSheet) {
      const loginData = loginSheet.getDataRange().getValues();
      for (let i = 1; i < loginData.length; i++) {
        if ((data.userId && loginData[i][0] === data.userId) || (data.email && loginData[i][1] === data.email)) {
          loginSheet.getRange(i + 1, 3).setValue(data.newName); // Column C: displayName
          break;
        }
      }
    }
  } catch (e) {
    // Ignore LoginData errors
  }

  if (found) {
    return ContentService.createTextOutput(JSON.stringify({ success: true, newName: data.newName }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({ success: false, error: "User not found" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function handleSyncLoginInfo(data) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const loginInfo = data.loginInfo || {};

  if (!loginInfo.email || !loginInfo.name) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: "Missing email or name" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  // 1. Handle LoginData sheet (Optional tracking)
  try {
    const loginSheet = ss.getSheetByName("LoginData");
    if (loginSheet) {
      const loginData = loginSheet.getDataRange().getValues();
      let loginRow = null;
      for (let i = 1; i < loginData.length; i++) {
        if (loginData[i][1] === loginInfo.email) { // Column B is email
          loginRow = i + 1;
          break;
        }
      }
      const timestamp = new Date().toISOString();
      if (loginRow) {
        loginSheet.getRange(loginRow, 3).setValue(loginInfo.name); // Column C: displayName
        loginSheet.getRange(loginRow, 4).setValue(timestamp); // Column D: lastLoginSyncAt
      } else {
        loginSheet.appendRow([loginInfo.id || '', loginInfo.email, loginInfo.name, timestamp]);
      }
    }
  } catch (e) {
    console.log("LoginData sheet error (ignoring): " + e.message);
  }

  // 2. Handle Users sheet (Core requirement)
  const usersSheet = ss.getSheetByName("Users");
  if (!usersSheet) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: "Users sheet not found" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const usersData = usersSheet.getDataRange().getValues();
  let userExists = false;

  for (let i = 1; i < usersData.length; i++) {
    if (usersData[i][2] === loginInfo.email) { // Column C is email
      // Update existing user's ID if needed
      if (loginInfo.id) usersSheet.getRange(i + 1, 1).setValue(loginInfo.id);    // Column A: UserId
      
      // ONLY update the name if the current name in the sheet is empty
      // This ensures that manual edits made via handleUpdateUserName are not overwritten by the default name on next login
      const currentSheetName = usersData[i][1];
      if (!currentSheetName || currentSheetName.trim() === "") {
        if (loginInfo.name) usersSheet.getRange(i + 1, 2).setValue(loginInfo.name); // Column B: Name
      }
      
      userExists = true;
      break;
    }
  }

  // Create new user if they don't exist
  if (!userExists) {
    const circleId = loginInfo.circleId || "circle_1"; // Default to circle_1 if not provided
    usersSheet.appendRow([
      loginInfo.id || '',      // Column A: UserId
      loginInfo.name || '',    // Column B: Name
      loginInfo.email || '',   // Column C: Email
      circleId                 // Column D: CircleId
    ]);
  }

  return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Login info synced successfully" }))
    .setMimeType(ContentService.MimeType.JSON);
}
