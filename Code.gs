function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
      .setTitle('Google Drive Copier')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// --- MAIN COPY FUNCTION ---
function startCopyJob(sourceInput, destInput, sessionId) {
  var cache = CacheService.getScriptCache();
  
  if (sessionId !== cache.get("LAST_SESSION_ID")) {
     cache.remove("KILL_SWITCH");
     cache.put("LAST_SESSION_ID", sessionId, 21600);
  }

  var sourceId = extractId(sourceInput);
  var destId = extractId(destInput);

  if (!sourceId || !destId) return "❌ Error: Invalid Links.";

  try {
    var source = DriveApp.getFolderById(sourceId);
    var destRoot = DriveApp.getFolderById(destId);
    
    var targetName = source.getName() + " (Copy)";
    var targetFolder;
    var existing = destRoot.getFoldersByName(targetName);
    
    if (existing.hasNext()) {
      targetFolder = existing.next();
      // updateLog("📂 Verifying Folder: " + targetName);
    } else {
      targetFolder = destRoot.createFolder(targetName);
      updateLog("📁 Created Root: " + targetName);
    }
    
    var result = processFolder(source, targetFolder, sessionId);
    
    if (result === "DONE") {
      updateLog("✅ SUCCESS: All files verified and copied!");
      return "DONE";
    } else if (result === "STOPPED") {
      updateLog("🛑 Job killed by user.");
      return "STOPPED";
    } else {
      updateLog("⚠️ Batch limit reached. Resuming...");
      return "TIMEOUT";
    }
  } catch (e) {
    updateLog("❌ Error: " + e.toString());
    return "ERROR";
  }
}

function extractId(url) {
  if (!url) return null;
  if (!url.includes("http")) return url.trim();
  var match = url.match(/folders\/([a-zA-Z0-9_-]+)/);
  if (match) return match[1];
  var match2 = url.match(/id=([a-zA-Z0-9_-]+)/);
  return match2 ? match2[1] : null;
}

// --- VISUAL LOGGING LOGIC ---
function processFolder(source, target, sessionId) {
  var cache = CacheService.getScriptCache();
  var sourceId = source.getId();
  
  // 1. SESSION MEMORY CHECK
  // If we finished this folder in this session, SKIP IT (Silence)
  var memoryKey = "DONE_" + sessionId + "_" + sourceId;
  if (cache.get(memoryKey) === "TRUE") return "SKIP";

  // 2. CHECK KILL SWITCH
  if (cache.get("KILL_SWITCH") === "TRUE") return "STOPPED";

  var startTime = new Date().getTime();

  // 3. FAST MAP
  var existingFilesMap = {};
  var tFiles = target.getFiles();
  while (tFiles.hasNext()) {
    existingFilesMap[tFiles.next().getName()] = true;
  }

  // 4. COPY & LOG FILES
  var files = source.getFiles();
  while (files.hasNext()) {
    if (cache.get("KILL_SWITCH") === "TRUE") return "STOPPED";
    if (new Date().getTime() - startTime > 270000) return "TIMEOUT";

    var file = files.next();
    
    if (!existingFilesMap[file.getName()]) {
      // MISSING: Copy it
      try {
        file.makeCopy(file.getName(), target);
        updateLog("📄 Copied: " + file.getName()); 
      } catch (e) {
        updateLog("❌ Failed: " + file.getName());
      }
    } else {
      // EXISTS: Log it (So you can see the check happening)
      updateLog("👀 Checked: " + file.getName());
    }
  }

  // 5. PROCESS SUB-FOLDERS
  var subFolders = source.getFolders();
  var allFinished = true;
  
  while (subFolders.hasNext()) {
    if (cache.get("KILL_SWITCH") === "TRUE") return "STOPPED";
    if (new Date().getTime() - startTime > 270000) return "TIMEOUT"; 

    var subFolder = subFolders.next();
    var subTarget;
    var existingSub = target.getFoldersByName(subFolder.getName());
    
    if (existingSub.hasNext()) {
      subTarget = existingSub.next();
      // Only log entering if we haven't skipped it
      // updateLog("📂 Entering: " + subFolder.getName());
    } else {
      subTarget = target.createFolder(subFolder.getName());
      updateLog("📁 Created Folder: " + subFolder.getName()); 
    }
    
    var status = processFolder(subFolder, subTarget, sessionId);
    if (status === "STOPPED") return "STOPPED"; 
    if (status === "TIMEOUT" || status === "PARTIAL") allFinished = false;
  }

  if (allFinished) {
    // MARK DONE -> This silences logs for this folder in future loops
    cache.put(memoryKey, "TRUE", 21600); 
    return "DONE";
  }
  return "PARTIAL";
}

function stopJobNow() {
  CacheService.getScriptCache().put("KILL_SWITCH", "TRUE", 600);
}

function updateLog(msg) {
  var cache = CacheService.getScriptCache();
  var currentLog = cache.get("LOG") || ""; 
  var newLog = msg + "<br>" + currentLog;  
  if (newLog.length > 90000) newLog = newLog.substring(0, 90000); 
  cache.put("LOG", newLog, 21600);
}

function getLog() {
  return CacheService.getScriptCache().get("LOG");
}

function resetLog() {
  CacheService.getScriptCache().remove("LOG");
  return "Log Cleared";
}

function clearMemory() {
  CacheService.getScriptCache().remove("LOG");
  CacheService.getScriptCache().remove("KILL_SWITCH");
  return "Memory Cleared!";
}
