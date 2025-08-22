# Static Site Generator - Implementation Guide

## Overview

This guide details how to build a static site generator that creates hybrid Next.js sites from our template. The generator will:
- Extract static configuration data from the `website_config` table
- Generate a new Next.js project with hardcoded configuration
- Keep property listings, testimonials, and contact forms as dynamic queries
- Deploy to Vercel with custom domain

## Architecture

```
Template Project (flexweb)
    ↓
Static Site Generator Script
    ↓
Data Extraction (website_config table)
    ↓
Code Generation & Transformation
    ↓
New Project Creation
    ↓
Vercel Deployment
```

## Step-by-Step Implementation

### Step 1: Create Generator Infrastructure

#### 1.1 Create Generator Directory Structure
```
flexweb/
├── scripts/
│   ├── generate-site/
│   │   ├── index.ts              # Main generator script
│   │   ├── data-extractor.ts     # Extract data from database
│   │   ├── code-transformer.ts   # Transform dynamic to static
│   │   ├── project-builder.ts    # Create new project
│   │   ├── deployer.ts           # Deploy to Vercel
│   │   └── utils.ts              # Helper functions
│   └── templates/
│       └── static-queries/       # Template files for static queries
```

#### 1.2 Update package.json
```json
{
  "scripts": {
    "generate-site": "tsx scripts/generate-site/index.ts"
  },
  "devDependencies": {
    "tsx": "^4.7.0",
    "@types/fs-extra": "^11.0.4",
    "fs-extra": "^11.2.0",
    "commander": "^12.0.0",
    "chalk": "^5.3.0"
  }
}
```

### Step 2: Data Extraction Module

#### 2.1 Create data-extractor.ts
```typescript
// scripts/generate-site/data-extractor.ts
import { db } from '../../src/server/db';
import { websiteProperties, accounts } from '../../src/server/db/vestaschema';
import { eq } from 'drizzle-orm';

export interface ExtractedData {
  accountId: string;
  accountName: string;
  websiteConfig: {
    seoProps: any;
    heroProps: any;
    aboutProps: any;
    featuredProps: any;
    propertiesProps: any;
    testimonialProps: any;
    contactProps: any;
    footerProps: any;
    headProps: any;
    socialLinks: any;
    logo: string;
    favicon: string;
  };
}

export async function extractDataForAccount(accountId: string): Promise<ExtractedData> {
  console.log(`📊 Extracting data for account ${accountId}...`);
  
  // Get account info
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.accountId, BigInt(accountId)))
    .limit(1);
    
  if (!account) {
    throw new Error(`Account ${accountId} not found`);
  }

  // Get website configuration
  const [config] = await db
    .select()
    .from(websiteProperties)
    .where(eq(websiteProperties.accountId, BigInt(accountId)))
    .limit(1);
    
  if (!config) {
    throw new Error(`Website configuration not found for account ${accountId}`);
  }

  // Parse all JSON fields
  return {
    accountId,
    accountName: account.name,
    websiteConfig: {
      seoProps: JSON.parse(config.seoProps),
      heroProps: JSON.parse(config.heroProps),
      aboutProps: JSON.parse(config.aboutProps),
      featuredProps: JSON.parse(config.featuredProps),
      propertiesProps: JSON.parse(config.propertiesProps),
      testimonialProps: JSON.parse(config.testimonialProps),
      contactProps: JSON.parse(config.contactProps || '{}'),
      footerProps: JSON.parse(config.footerProps),
      headProps: JSON.parse(config.headProps),
      socialLinks: JSON.parse(config.socialLinks),
      logo: config.logo,
      favicon: config.favicon
    }
  };
}
```

### Step 3: Code Transformation Module

#### 3.1 Create code-transformer.ts
```typescript
// scripts/generate-site/code-transformer.ts
import fs from 'fs-extra';
import path from 'path';
import { ExtractedData } from './data-extractor';

export async function transformQueryFiles(projectDir: string, data: ExtractedData) {
  console.log('🔄 Transforming query files to static...');
  
  const queriesDir = path.join(projectDir, 'src/server/queries');
  
  // Transform each query file
  const transformations = [
    { file: 'website-config.ts', data: { seoProps: data.websiteConfig.seoProps, propertiesProps: data.websiteConfig.propertiesProps } },
    { file: 'hero.ts', data: data.websiteConfig.heroProps },
    { file: 'about.ts', data: data.websiteConfig.aboutProps },
    { file: 'footer.ts', data: data.websiteConfig.footerProps },
    { file: 'head.ts', data: data.websiteConfig.headProps },
    { file: 'social.ts', data: data.websiteConfig.socialLinks },
    { file: 'logo.ts', data: { logo: data.websiteConfig.logo, favicon: data.websiteConfig.favicon } },
    { file: 'navbar.ts', data: {} }, // Navbar might use logo data
  ];

  for (const { file, data } of transformations) {
    await transformQueryFile(path.join(queriesDir, file), data);
  }
}

async function transformQueryFile(filePath: string, staticData: any) {
  if (!await fs.pathExists(filePath)) {
    console.warn(`⚠️  File not found: ${filePath}`);
    return;
  }

  let content = await fs.readFile(filePath, 'utf-8');
  
  // Remove imports we don't need
  content = content.replace(/import.*from.*["']\.\.\/db["'];?\n/g, '');
  content = content.replace(/import.*from.*["']drizzle-orm["'];?\n/g, '');
  content = content.replace(/import.*from.*["']react["'];?\n/g, '');
  content = content.replace(/import.*vestaschema.*\n/g, '');
  
  // Remove 'use server' directive
  content = content.replace(/['"]use server['"];?\n/g, '');
  
  // Find all exported functions and replace them
  const functionRegex = /export const (\w+) = cache\(async \(\): Promise<(.+?)> => \{[\s\S]*?\}\)\s*\)/g;
  const matches = [...content.matchAll(functionRegex)];
  
  for (const match of matches) {
    const functionName = match[1];
    const returnType = match[2];
    const fullMatch = match[0];
    
    // Extract the specific data for this function
    const functionData = extractDataForFunction(functionName, staticData);
    
    // Create static replacement
    const staticFunction = `export const ${functionName} = (): ${returnType} => {
  return ${JSON.stringify(functionData, null, 2)};
}`;
    
    content = content.replace(fullMatch, staticFunction);
  }
  
  // Remove ACCOUNT_ID constant since we'll use env variable
  content = content.replace(/const ACCOUNT_ID = \d+n?\n/g, '');
  
  await fs.writeFile(filePath, content);
}

function extractDataForFunction(functionName: string, data: any): any {
  // Map function names to their data
  const mappings: Record<string, any> = {
    getPropertiesConfig: data.propertiesProps || data,
    getSEOConfig: data.seoProps || data,
    getHeroProps: data,
    getAboutProps: data,
    getFooterProps: data,
    getHeadProps: data,
    getSocialLinks: data,
    getLogoConfig: data,
    // Add more mappings as needed
  };
  
  return mappings[functionName] || data;
}
```

### Step 4: Project Builder Module

#### 4.1 Create project-builder.ts
```typescript
// scripts/generate-site/project-builder.ts
import fs from 'fs-extra';
import path from 'path';
import { execSync } from 'child_process';
import { ExtractedData } from './data-extractor';

export async function buildProject(
  clientName: string,
  data: ExtractedData
): Promise<string> {
  console.log(`🏗️  Building project for ${clientName}...`);
  
  // Create project directory
  const projectsBaseDir = path.join(process.env.HOME || '', 'generated-sites');
  await fs.ensureDir(projectsBaseDir);
  
  const projectDir = path.join(projectsBaseDir, clientName);
  
  // Remove existing project if it exists
  if (await fs.pathExists(projectDir)) {
    console.log('🗑️  Removing existing project...');
    await fs.remove(projectDir);
  }
  
  // Copy template project
  console.log('📁 Copying template project...');
  const templateDir = process.cwd(); // Current flexweb directory
  await fs.copy(templateDir, projectDir, {
    filter: (src) => {
      // Exclude directories we don't want to copy
      const excludes = [
        'node_modules',
        '.next',
        '.git',
        'generated-sites',
        '.env',
        '.env.local'
      ];
      return !excludes.some(exclude => src.includes(exclude));
    }
  });
  
  // Create .env.local file with account ID
  const envContent = `# Generated Site Configuration
NEXT_PUBLIC_ACCOUNT_ID=${data.accountId}

# Database Configuration (copy from template .env)
TURSO_DATABASE_URL=${process.env.TURSO_DATABASE_URL}
TURSO_AUTH_TOKEN=${process.env.TURSO_AUTH_TOKEN}

# AWS S3 Configuration (for images)
AWS_ACCESS_KEY_ID=${process.env.AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${process.env.AWS_SECRET_ACCESS_KEY}
AWS_REGION=${process.env.AWS_REGION}
AWS_S3_BUCKET_NAME=${process.env.AWS_S3_BUCKET_NAME}
`;
  
  await fs.writeFile(path.join(projectDir, '.env.local'), envContent);
  
  // Update package.json with new project name
  const packageJsonPath = path.join(projectDir, 'package.json');
  const packageJson = await fs.readJson(packageJsonPath);
  packageJson.name = `${clientName}-site`;
  await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
  
  // Update dynamic queries to use environment variable
  await updateDynamicQueries(projectDir);
  
  return projectDir;
}

async function updateDynamicQueries(projectDir: string) {
  console.log('🔧 Updating dynamic queries to use NEXT_PUBLIC_ACCOUNT_ID...');
  
  // List of files that contain dynamic queries
  const dynamicQueryFiles = [
    'src/server/queries/properties.ts',
    'src/server/queries/listings.ts',
    'src/server/queries/testimonial.ts',
    'src/server/queries/testimonial_reviews.ts',
    'src/server/queries/featured_properties.ts',
    'src/server/actions/property-listing.ts'
  ];
  
  for (const file of dynamicQueryFiles) {
    const filePath = path.join(projectDir, file);
    if (await fs.pathExists(filePath)) {
      let content = await fs.readFile(filePath, 'utf-8');
      
      // Replace hardcoded ACCOUNT_ID with environment variable
      content = content.replace(
        /const ACCOUNT_ID = \d+n?/g,
        'const ACCOUNT_ID = BigInt(process.env.NEXT_PUBLIC_ACCOUNT_ID!)'
      );
      
      await fs.writeFile(filePath, content);
    }
  }
}
```

### Step 5: Deployment Module

#### 5.1 Create deployer.ts
```typescript
// scripts/generate-site/deployer.ts
import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs-extra';

interface DeploymentOptions {
  projectDir: string;
  projectName: string;
  domain?: string;
}

export async function deployToVercel(options: DeploymentOptions): Promise<string> {
  const { projectDir, projectName, domain } = options;
  
  console.log(`🚀 Deploying ${projectName} to Vercel...`);
  
  // Change to project directory
  process.chdir(projectDir);
  
  // Install dependencies
  console.log('📦 Installing dependencies...');
  execSync('pnpm install', { stdio: 'inherit' });
  
  // Build the project
  console.log('🔨 Building project...');
  execSync('pnpm run build', { stdio: 'inherit' });
  
  // Deploy to Vercel
  console.log('☁️  Deploying to Vercel...');
  
  // Create vercel.json if it doesn't exist
  const vercelConfig = {
    name: projectName,
    framework: 'nextjs',
    buildCommand: 'pnpm run build',
    outputDirectory: '.next'
  };
  
  await fs.writeJson(path.join(projectDir, 'vercel.json'), vercelConfig, { spaces: 2 });
  
  // Deploy command
  let deployCommand = `vercel --yes --name ${projectName}`;
  
  // Add production flag
  deployCommand += ' --prod';
  
  // Execute deployment
  const output = execSync(deployCommand, { 
    stdio: 'pipe',
    encoding: 'utf-8' 
  });
  
  // Extract deployment URL from output
  const deploymentUrl = output.trim().split('\n').pop() || '';
  
  console.log(`✅ Deployed to: ${deploymentUrl}`);
  
  // Set custom domain if provided
  if (domain) {
    console.log(`🌐 Setting custom domain: ${domain}`);
    execSync(`vercel domains add ${domain} ${projectName}`, { stdio: 'inherit' });
  }
  
  return deploymentUrl;
}
```

### Step 6: Main Generator Script

#### 6.1 Create index.ts
```typescript
// scripts/generate-site/index.ts
import { Command } from 'commander';
import chalk from 'chalk';
import { extractDataForAccount } from './data-extractor';
import { transformQueryFiles } from './code-transformer';
import { buildProject } from './project-builder';
import { deployToVercel } from './deployer';
import path from 'path';

const program = new Command();

program
  .name('generate-site')
  .description('Generate a static site from template for a specific account')
  .version('1.0.0')
  .requiredOption('-a, --accountId <id>', 'Account ID to generate site for')
  .requiredOption('-n, --name <name>', 'Client name (used for folder and project name)')
  .option('-d, --domain <domain>', 'Custom domain for the site')
  .option('--skip-deploy', 'Skip deployment to Vercel')
  .option('--keep-local', 'Keep local files after deployment');

program.parse();

const options = program.opts();

async function main() {
  try {
    console.log(chalk.blue('🚀 Starting Static Site Generation'));
    console.log(chalk.gray(`Account ID: ${options.accountId}`));
    console.log(chalk.gray(`Client Name: ${options.name}`));
    
    // Step 1: Extract data
    console.log(chalk.yellow('\n📊 Step 1: Extracting data from database...'));
    const data = await extractDataForAccount(options.accountId);
    console.log(chalk.green('✓ Data extracted successfully'));
    
    // Step 2: Build project
    console.log(chalk.yellow('\n🏗️  Step 2: Building project...'));
    const projectDir = await buildProject(options.name, data);
    console.log(chalk.green(`✓ Project built at: ${projectDir}`));
    
    // Step 3: Transform queries
    console.log(chalk.yellow('\n🔄 Step 3: Transforming queries to static...'));
    await transformQueryFiles(projectDir, data);
    console.log(chalk.green('✓ Queries transformed successfully'));
    
    // Step 4: Deploy (optional)
    if (!options.skipDeploy) {
      console.log(chalk.yellow('\n🚀 Step 4: Deploying to Vercel...'));
      const deploymentUrl = await deployToVercel({
        projectDir,
        projectName: options.name,
        domain: options.domain
      });
      console.log(chalk.green(`✓ Deployed successfully: ${deploymentUrl}`));
    }
    
    // Summary
    console.log(chalk.blue('\n✨ Static site generation completed!'));
    console.log(chalk.gray(`Project location: ${projectDir}`));
    
    if (options.domain) {
      console.log(chalk.gray(`Domain: ${options.domain}`));
    }
    
    // Cleanup (optional)
    if (!options.keepLocal && !options.skipDeploy) {
      console.log(chalk.yellow('\n🧹 Cleaning up local files...'));
      // Optionally remove local project after deployment
      // await fs.remove(projectDir);
    }
    
  } catch (error) {
    console.error(chalk.red('\n❌ Error:'), error);
    process.exit(1);
  }
}

main();
```

### Step 7: Usage Instructions

#### 7.1 Basic Usage
```bash
# Generate and deploy a site
pnpm run generate-site -- --accountId 2251799813685249 --name "acropolis-realty" --domain "acropolis.com"

# Generate without deploying
pnpm run generate-site -- --accountId 2251799813685249 --name "test-client" --skip-deploy

# Generate, deploy, and keep local files
pnpm run generate-site -- --accountId 2251799813685249 --name "client-xyz" --keep-local
```

#### 7.2 Prerequisites
1. Install Vercel CLI globally: `npm i -g vercel`
2. Login to Vercel: `vercel login`
3. Ensure database environment variables are set in your template project

### Step 8: Testing & Validation

#### 8.1 Create test script
```typescript
// scripts/generate-site/test-generator.ts
import { extractDataForAccount } from './data-extractor';

async function testExtraction() {
  try {
    const data = await extractDataForAccount('2251799813685249');
    console.log('Extracted data:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testExtraction();
```

Run with: `tsx scripts/generate-site/test-generator.ts`

## Important Notes

### What Gets Converted to Static
- All queries from `website_config` table:
  - SEO configuration
  - Hero section content
  - About section content
  - Footer content
  - Social links
  - Logo/favicon URLs
  - Head metadata

### What Remains Dynamic
- Property listings (`searchListings`, `getPropertyById`)
- Testimonials (`getTestimonials`)
- Contact form submissions
- Property search functionality
- Any real-time data

### Environment Variables in Generated Sites
Each generated site needs:
```env
NEXT_PUBLIC_ACCOUNT_ID=123456789  # Used for dynamic queries
TURSO_DATABASE_URL=...            # Database connection
TURSO_AUTH_TOKEN=...              # Database auth
AWS_ACCESS_KEY_ID=...             # For S3 images
AWS_SECRET_ACCESS_KEY=...         # For S3 images
```

### Deployment Considerations
1. Each site is a separate Vercel project
2. Custom domains are configured during deployment
3. Environment variables must be set in Vercel dashboard
4. Database connection is shared across all sites

## Troubleshooting

### Common Issues

1. **"Account not found" error**
   - Verify the account ID exists in the database
   - Check database connection

2. **Deployment fails**
   - Ensure Vercel CLI is installed and logged in
   - Check that all environment variables are set
   - Verify build succeeds locally first

3. **Static data not showing**
   - Check that query transformation completed
   - Verify JSON parsing doesn't fail
   - Look for console errors in browser

### Debug Mode
Add verbose logging by modifying the scripts:
```typescript
const DEBUG = process.env.DEBUG === 'true';
if (DEBUG) console.log('Transforming:', functionName, data);
```

Run with: `DEBUG=true pnpm run generate-site ...`