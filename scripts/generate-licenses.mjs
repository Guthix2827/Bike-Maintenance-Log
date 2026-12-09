import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(
    new URL('../', import.meta.url),
);

const outputDirectory = path.join(
    root,
    'src/generated',
);

const outputFile = path.join(
    outputDirectory,
    'licenses.json',
);

function readJson(file) {
    return JSON.parse(
        fs.readFileSync(file, 'utf8'),
    );
}

function readText(file) {
    return fs.readFileSync(file, 'utf8');
}

function getRepositoryUrl(repository) {
    const value =
        typeof repository === 'string'
            ? repository
            : repository?.url;

    if (!value) {
        return null;
    }

    const normalized = value
        .replace(/^git\+/, '')
        .replace(/^git:\/\//, 'https://')
        .replace(/^git@github\.com:/, 'https://github.com/')
        .replace(/^ssh:\/\/git@github\.com\//, 'https://github.com/')
        .replace(/^github:/, 'https://github.com/')
        .replace(/\.git$/, '');

    return /^https?:\/\//i.test(normalized)
        ? normalized
        : null;
}

function collectLicenseFiles(directory) {
    return fs.readdirSync(directory, {
        withFileTypes: true,
    })
        .filter((entry) =>
            entry.isFile() &&
            /^(licen[cs]es?|copying|copyright|notices?|third[-_ ]party[-_ ](?:licenses?|notices?))(?:[._-].*)?$/i
                .test(entry.name),
        )
        .sort((a, b) =>
            a.name.localeCompare(b.name),
        )
        .map((entry) => ({
            filename: entry.name,

            text: readText(
                path.join(directory, entry.name),
            ),
        }));
}

function getLicenseIdentifier(manifest) {
    if (typeof manifest.license === 'string') {
        return manifest.license;
    }

    if (manifest.license?.type) {
        return manifest.license.type;
    }

    if (Array.isArray(manifest.licenses)) {
        return manifest.licenses
            .map((license) =>
                typeof license === 'string'
                    ? license
                    : license.type,
            )
            .filter(Boolean)
            .join(' OR ') || 'Unknown';
    }

    return 'Unknown';
}

const lockfile = readJson(
    path.join(root, 'package-lock.json'),
);

const appManifest = readJson(
    path.join(root, 'package.json'),
);

if (!lockfile.packages) {
    throw new Error(
        'Unsupported package-lock.json format.',
    );
}

const packages = new Map();
const missingPackages = [];

for (const [location, metadata] of Object.entries(
    lockfile.packages,
)) {
    if (!location.startsWith('node_modules/')) {
        continue;
    }

    // Exclude development-only dependencies.
    if (metadata.dev === true) {
        continue;
    }

    const directory = path.join(root, location);

    const manifestFile = path.join(
        directory,
        'package.json',
    );

    if (!fs.existsSync(manifestFile)) {
        if (!metadata.optional) {
            missingPackages.push(location);
        }

        continue;
    }

    const manifest = readJson(manifestFile);

    const id =
        `${manifest.name}@${manifest.version}`;

    const files = collectLicenseFiles(directory);

    const existing = packages.get(id);

    if (existing) {
        // Preserve distinct notices from duplicate
        // installations of the same package version.
        for (const file of files) {
            if (!existing.files.some(
                (item) =>
                    item.filename === file.filename &&
                    item.text === file.text,
            )) {
                existing.files.push(file);
            }
        }

        continue;
    }

    packages.set(id, {
        id,

        name: manifest.name,

        version: manifest.version,

        license: getLicenseIdentifier(manifest),

        repositoryUrl: getRepositoryUrl(
            manifest.repository,
        ),

        files,
    });
}

if (missingPackages.length > 0) {
    throw new Error(
        'Missing installed dependencies:\n' +
        missingPackages.join('\n') +
        '\nRun npm ci before generating licenses.',
    );
}

const dependencies = [...packages.values()]
    .sort((a, b) =>
        a.name.localeCompare(b.name) ||
        a.version.localeCompare(b.version),
    );

const application = {
    id: 'application',

    name: 'Bike Maintenance Log',

    version: appManifest.version,

    license: 'Source-available',

    repositoryUrl:
        'https://github.com/Guthix2827/Bike-Maintenance-Log',

    files: [
        {
            filename: 'LICENSE',

            text: readText(
                path.join(root, 'LICENSE'),
            ),
        },
    ],
};

const result = {
    application,
    dependencies,
};

fs.mkdirSync(outputDirectory, {
    recursive: true,
});

fs.writeFileSync(
    outputFile,
    JSON.stringify(result, null, 2) + '\n',
    'utf8',
);

const missingLicenses = dependencies.filter(
    (dependency) =>
        dependency.files.length === 0,
);

const unknownLicenses = dependencies.filter(
    (dependency) =>
        dependency.license === 'Unknown',
);

console.log('\nLicense generation complete.\n');

console.log(
    `Dependencies collected: ${dependencies.length}`,
);

console.log(
    `Missing license files: ${missingLicenses.length}`,
);

console.log(
    `Unknown license identifiers: ${unknownLicenses.length}`,
);

console.log(
    `Output: ${path.relative(root, outputFile)}`,
);

if (missingLicenses.length > 0) {
    console.warn('\nPackages without license files:');

    for (const dependency of missingLicenses) {
        console.warn(
            `- ${dependency.id} (${dependency.license})`,
        );
    }
}

if (unknownLicenses.length > 0) {
    console.warn('\nPackages with unknown licenses:');

    for (const dependency of unknownLicenses) {
        console.warn(`- ${dependency.id}`);
    }
}