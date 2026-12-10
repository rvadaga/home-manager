// Search Privacy stores individual folder exclusions through CoreServices.
ObjC.import('CoreServices');
ObjC.bindFunction('_MDCopyExclusionList', ['id', []]);
ObjC.bindFunction('_MDSetExclusion', ['int', ['id', 'unsigned char']]);

function readPaths(file) {
    const text = $.NSString.stringWithContentsOfFileEncodingError(file, $.NSUTF8StringEncoding, null);
    return JSON.parse(ObjC.unwrap(text));
}

function currentPaths() {
    const paths = ObjC.deepUnwrap($._MDCopyExclusionList());
    if (!Array.isArray(paths)) throw new Error('Could not read Spotlight Search Privacy');
    return new Set(paths);
}

function setExcluded(path, excluded) {
    const status = $._MDSetExclusion($(path), Number(excluded));
    if (status !== 0 || currentPaths().has(path) !== excluded) {
        throw new Error('Could not update Spotlight exclusion for ' + path + ' (status ' + status + ')');
    }
}

function run([manifest, previousManifest]) {
    const files = $.NSFileManager.defaultManager;
    const desired = new Set(readPaths(manifest));
    const current = currentPaths();
    for (const path of desired) {
        // Spotlight requires an existing directory. Retry missing paths on the next activation.
        const isDirectory = Ref();
        if (!current.has(path) && files.fileExistsAtPathIsDirectory(path, isDirectory) && isDirectory[0]) {
            setExcluded(path, true);
        }
    }
    if (files.fileExistsAtPath(previousManifest)) {
        for (const path of readPaths(previousManifest)) {
            if (!desired.has(path) && current.has(path)) setExcluded(path, false);
        }
    }
}
