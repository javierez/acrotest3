name: "Static Site Generator - Complete Implementation PRP"
description: |

## Purpose
Implement a comprehensive static site generator that transforms the Flexweb Next.js template into hybrid static sites with hardcoded configuration data from the database while preserving dynamic functionality for property listings, testimonials, and contact forms.

## Core Principles
1. **Context is King**: Database schema understanding, query patterns, and build process knowledge
2. **Validation Loops**: Executable build, lint, and deployment verification
3. **Information Dense**: Leverage existing patterns from src/server/queries/
4. **Progressive Success**: Build, transform, deploy, verify
5. **Global rules**: Follow all conventions in CLAUDE.md

---

## Goal
Create a CLI-driven static site generator that extracts configuration data from the `website_config` table, transforms dynamic Next.js queries into static data, builds new projects, and deploys them to Vercel with custom domains.

## Why
- **Business Value**: Enable rapid deployment of customized real estate websites for different clients
- **Performance**: Static generation improves site speed and SEO for marketing content
- **Scalability**: Generate multiple client sites from a single template without manual duplication
- **Cost Efficiency**: Reduce server costs through static content delivery

## What
A command-line tool that:
1. Extracts website configuration from SingleStore database
2. Transforms dynamic server queries into static data
3. Creates new Next.js projects with client-specific configuration
4. Deploys to Vercel with environment variables and custom domains
5. Maintains dynamic functionality for property searches and contact forms

### Success Criteria
- [ ] CLI successfully extracts data for any valid account ID
- [ ] Generated sites build and deploy without errors
- [ ] Static content (hero, about, footer) loads from hardcoded data
- [ ] Dynamic content (properties, testimonials) still queries database
- [ ] Custom domains properly configured on Vercel
- [ ] Environment variables correctly set for database access
- [ ] Generated sites pass all validation checks

## All Needed Context

### Documentation & References
```yaml
- url: https://nextjs.org/docs/app/building-your-application/rendering/server-components
  why: App Router server components are used throughout the codebase
  
- url: https://orm.drizzle.team/docs/overview
  why: Understanding Drizzle ORM patterns for data extraction
  section: TypeScript integration and schema definitions
  critical: JSON field parsing and BigInt handling for account IDs
  
- url: https://vercel.com/docs/cli
  why: Deployment automation and environment variable management
  section: Project creation and domain configuration
  critical: Environment variables must be set after deployment
  
- file: src/server/db/vestaschema.ts
  why: Database schema definitions, especially websiteProperties table
  critical: All JSON fields need proper parsing in static generator
  
- file: src/server/queries/website-config.ts
  why: Pattern for extracting configuration data
  critical: Shows how JSON fields are parsed and cached
  
- file: src/server/queries/hero.ts
  why: Example of static configuration query pattern
  
- file: src/server/queries/properties.ts
  why: Example of dynamic query that should remain unchanged
  
- docfile: public/claude/PRPs/explanations/static-site-generator-guide.md
  why: Detailed implementation guide with code examples
  critical: Contains exact file structure and transformation patterns
```

### Current Codebase Tree
```bash
flexweb/
├── src/
│   ├── app/                    # Next.js App Router pages
│   ├── components/             # React components (UI and page sections)
│   ├── lib/                    # Utilities (validations, utils)
│   ├── server/                 # Server-side code
│   │   ├── db/                # Database connection & schemas
│   │   │   └── vestaschema.ts # Main database schema
│   │   ├── queries/           # Data fetching functions (to be transformed)
│   │   │   ├── website-config.ts
│   │   │   ├── hero.ts
│   │   │   ├── about.ts
│   │   │   ├── footer.ts
│   │   │   ├── properties.ts   # Remains dynamic
│   │   │   └── testimonial.ts  # Remains dynamic
│   │   └── actions/           # Server actions
│   └── styles/                # Tailwind CSS
├── public/                    # Static assets
└── package.json              # Dependencies and scripts
```

### Desired Codebase Tree with New Files
```bash
flexweb/
├── scripts/
│   └── generate-site/         # NEW: Static site generator
│       ├── index.ts          # Main CLI script with Commander.js
│       ├── data-extractor.ts # Extract data from websiteProperties table
│       ├── code-transformer.ts # Transform queries from dynamic to static
│       ├── project-builder.ts # Copy template and configure new project
│       ├── deployer.ts       # Vercel deployment automation
│       └── utils.ts          # Helper functions and constants
└── (existing structure unchanged)

Generated sites structure:
~/generated-sites/
├── {client-name}/            # NEW: Generated project directory
│   ├── src/server/queries/   # Transformed query files (static data)
│   ├── .env.local           # Client-specific environment variables
│   ├── package.json         # Updated project name
│   └── (rest of template copied)
```

### Known Gotchas of our Codebase & Library Quirks
```typescript
// CRITICAL: SingleStore requires BigInt for large ID fields
// Example: account IDs are stored as BigInt, must convert properly
const ACCOUNT_ID = BigInt(process.env.NEXT_PUBLIC_ACCOUNT_ID!);

// CRITICAL: Drizzle ORM JSON fields need JSON.parse()
// Example: JSON.parse(config.heroProps || '{}')
// Always provide fallback values for missing JSON data

// CRITICAL: Next.js 15 App Router server components by default
// Queries use React.cache() for memoization
// 'use server' directive required for server functions

// CRITICAL: Environment variables for client-side access need NEXT_PUBLIC_ prefix
// Database access in generated sites requires proper env var setup

// CRITICAL: Vercel CLI requires authentication before deployment
// Custom domains need separate API call after deployment

// GOTCHA: File copying must exclude node_modules, .next, .git directories
// GOTCHA: Generated sites need separate package.json with updated name
```

## Implementation Blueprint

### Data Models and Structure
```typescript
// Core interfaces for extracted data
interface ExtractedData {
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

// CLI options interface
interface GeneratorOptions {
  accountId: string;
  name: string;
  domain?: string;
  skipDeploy?: boolean;
  keepLocal?: boolean;
}

// File transformation mapping
interface QueryTransformation {
  file: string;
  functionName: string;
  staticData: any;
  preservePattern: boolean;
}
```

### List of Tasks to Complete in Order

```yaml
Task 1: Setup Generator Infrastructure
CREATE scripts/generate-site/ directory structure:
  - ENSURE directory exists: mkdir -p scripts/generate-site
  - CREATE index.ts (main CLI entry point)
  - CREATE data-extractor.ts (database operations)
  - CREATE code-transformer.ts (query file transformations)  
  - CREATE project-builder.ts (project creation and copying)
  - CREATE deployer.ts (Vercel deployment)
  - CREATE utils.ts (shared helper functions)

MODIFY package.json:
  - ADD script: "generate-site": "tsx scripts/generate-site/index.ts"
  - ADD dependencies: tsx, commander, chalk, fs-extra, @types/fs-extra

Task 2: Implement Data Extraction Module
CREATE scripts/generate-site/data-extractor.ts:
  - IMPORT db connection from src/server/db
  - IMPORT schema from src/server/db/vestaschema  
  - PATTERN: Mirror existing query patterns from src/server/queries/
  - CRITICAL: Handle BigInt conversion for account IDs
  - FUNCTION: extractDataForAccount(accountId: string): Promise<ExtractedData>
  - ERROR HANDLING: Proper validation for missing accounts/configs
  - JSON PARSING: Parse all JSON fields with fallbacks

Task 3: Implement Code Transformation Module  
CREATE scripts/generate-site/code-transformer.ts:
  - FUNCTION: transformQueryFiles(projectDir: string, data: ExtractedData)
  - TARGET FILES: All files in src/server/queries/ that contain static data
  - PRESERVE FILES: properties.ts, listings.ts, testimonial.ts (dynamic queries)
  - TRANSFORMATION LOGIC:
    - Remove database imports and drizzle-orm imports
    - Remove 'use server' directives for static functions
    - Replace cache() async functions with synchronous static data returns
    - Map function names to appropriate data from ExtractedData
  - PATTERN: Use regex to find and replace function signatures
  - VALIDATION: Ensure transformed functions maintain TypeScript types

Task 4: Implement Project Builder Module
CREATE scripts/generate-site/project-builder.ts:
  - FUNCTION: buildProject(clientName: string, data: ExtractedData): Promise<string>
  - DIRECTORY CREATION: ~/generated-sites/{clientName}
  - FILE COPYING: Copy entire template excluding node_modules, .next, .git
  - ENVIRONMENT SETUP: Create .env.local with:
    - NEXT_PUBLIC_ACCOUNT_ID={data.accountId}
    - Database connection variables (copied from template)
    - AWS S3 configuration (for images)
  - PACKAGE.JSON UPDATE: Change project name to {clientName}-site
  - DYNAMIC QUERY UPDATES: Update remaining dynamic queries to use NEXT_PUBLIC_ACCOUNT_ID

Task 5: Implement Deployment Module
CREATE scripts/generate-site/deployer.ts:
  - FUNCTION: deployToVercel(options: DeploymentOptions): Promise<string>
  - PREREQUISITES: Verify Vercel CLI is installed and authenticated
  - BUILD PROCESS: Run pnpm install && pnpm build in project directory
  - VERCEL CONFIG: Create vercel.json with project configuration
  - DEPLOYMENT: Execute vercel --yes --name {projectName} --prod
  - DOMAIN SETUP: Configure custom domain if provided
  - ENVIRONMENT VARIABLES: Set production environment variables via CLI
  - RETURN: Deployment URL for confirmation

Task 6: Implement Main CLI Script
CREATE scripts/generate-site/index.ts:
  - SETUP: Commander.js CLI with required options
  - OPTIONS: --accountId, --name, optional --domain, --skip-deploy, --keep-local
  - FLOW: Data extraction → Project building → Query transformation → Deployment
  - ERROR HANDLING: Comprehensive error messages with colored output (chalk)
  - LOGGING: Progress indicators for each step
  - CLEANUP: Optional local file cleanup after deployment

Task 7: Testing and Validation
CREATE scripts/generate-site/test-generator.ts:
  - TEST: Data extraction with known account ID
  - TEST: File transformation logic
  - VALIDATION: Generated project builds successfully
  - INTEGRATION TEST: End-to-end generation and deployment

Task 8: Documentation and Usage
UPDATE README or create usage documentation:
  - PREREQUISITES: Vercel CLI setup, database access
  - USAGE EXAMPLES: Basic and advanced CLI usage
  - TROUBLESHOOTING: Common issues and solutions
```

### Per Task Pseudocode

```typescript
// Task 2: Data Extraction (data-extractor.ts)
export async function extractDataForAccount(accountId: string): Promise<ExtractedData> {
  // CRITICAL: Convert string to BigInt for database query
  const accountIdBigInt = BigInt(accountId);
  
  // PATTERN: Follow existing database query patterns
  const [account] = await db
    .select()
    .from(accounts)
    .where(eq(accounts.accountId, accountIdBigInt))
    .limit(1);
    
  // ERROR HANDLING: Validate account exists
  if (!account) {
    throw new Error(`Account ${accountId} not found`);
  }
  
  // PATTERN: Query websiteProperties table like existing queries
  const [config] = await db
    .select()
    .from(websiteProperties)  
    .where(eq(websiteProperties.accountId, accountIdBigInt))
    .limit(1);
    
  // JSON PARSING: Parse all configuration fields with fallbacks
  return {
    accountId,
    accountName: account.name,
    websiteConfig: {
      seoProps: JSON.parse(config.seoProps || '{}'),
      heroProps: JSON.parse(config.heroProps || '{}'),
      // ... parse all other JSON fields
    }
  };
}

// Task 3: Code Transformation (code-transformer.ts)
async function transformQueryFile(filePath: string, staticData: any) {
  let content = await fs.readFile(filePath, 'utf-8');
  
  // REMOVE: Database imports not needed for static data
  content = content.replace(/import.*from.*["']\.\.\/db["'];?\n/g, '');
  content = content.replace(/import.*from.*["']drizzle-orm["'];?\n/g, '');
  
  // REMOVE: Server directive for static functions
  content = content.replace(/['"]use server['"];?\n/g, '');
  
  // TRANSFORM: Convert cached async functions to static returns
  const functionRegex = /export const (\w+) = cache\(async \(\): Promise<(.+?)> => \{[\s\S]*?\}\)\s*\)/g;
  
  content = content.replace(functionRegex, (match, functionName, returnType) => {
    const functionData = extractDataForFunction(functionName, staticData);
    return `export const ${functionName} = (): ${returnType} => {
  return ${JSON.stringify(functionData, null, 2)};
}`;
  });
  
  await fs.writeFile(filePath, content);
}

// Task 4: Project Building (project-builder.ts)
export async function buildProject(clientName: string, data: ExtractedData): Promise<string> {
  const projectDir = path.join(process.env.HOME, 'generated-sites', clientName);
  
  // CLEANUP: Remove existing project
  if (await fs.pathExists(projectDir)) {
    await fs.remove(projectDir);
  }
  
  // COPY: Template project with exclusions
  await fs.copy(process.cwd(), projectDir, {
    filter: (src) => {
      const excludes = ['node_modules', '.next', '.git', 'generated-sites'];
      return !excludes.some(exclude => src.includes(exclude));
    }
  });
  
  // ENVIRONMENT: Create client-specific .env.local
  const envContent = `NEXT_PUBLIC_ACCOUNT_ID=${data.accountId}\n` +
    `TURSO_DATABASE_URL=${process.env.TURSO_DATABASE_URL}\n` +
    `TURSO_AUTH_TOKEN=${process.env.TURSO_AUTH_TOKEN}\n`;
    
  await fs.writeFile(path.join(projectDir, '.env.local'), envContent);
  
  return projectDir;
}
```

### Integration Points
```yaml
DATABASE:
  - schema: "Use existing src/server/db/vestaschema.ts"
  - connection: "Reuse existing db connection and patterns"
  - types: "Import existing types from schema"
  
ENVIRONMENT:
  - template: "Copy database vars from template .env.local"
  - generated: "Add NEXT_PUBLIC_ACCOUNT_ID to each generated site"
  - vercel: "Set environment variables via CLI after deployment"
  
SCRIPTS:
  - add to: package.json
  - command: "pnpm run generate-site"
  - dependencies: "tsx, commander, chalk, fs-extra"
  
DEPLOYMENT:
  - platform: "Vercel via CLI"
  - authentication: "Requires vercel login"
  - domains: "Custom domain configuration via API"
```

## Validation Loop

### Level 1: Syntax & Style
```bash
# Run these FIRST in the main flexweb directory
pnpm lint:fix              # Auto-fix ESLint issues
pnpm typecheck             # TypeScript type checking  
pnpm format:write          # Format with Prettier

# Test the generator script compilation
npx tsx scripts/generate-site/index.ts --help

# Expected: CLI help output with no compilation errors
```

### Level 2: Component & Integration Testing
```bash
# Test data extraction with known account ID
npx tsx -e "
import { extractDataForAccount } from './scripts/generate-site/data-extractor.js';
extractDataForAccount('2251799813685249').then(console.log);
"

# Test project generation without deployment
pnpm run generate-site -- --accountId 2251799813685249 --name test-client --skip-deploy

# Verify generated project structure
ls ~/generated-sites/test-client/
ls ~/generated-sites/test-client/src/server/queries/

# Test generated project builds
cd ~/generated-sites/test-client
pnpm install
pnpm build

# Expected: Successful build with no errors
```

### Level 3: End-to-End Testing
```bash
# Full generation and deployment test
pnpm run generate-site -- --accountId 2251799813685249 --name e2e-test --domain test.example.com

# Verify deployment success
curl -I https://e2e-test.vercel.app

# Test static content loads properly
curl https://e2e-test.vercel.app | grep -i "hero\|about\|footer"

# Test dynamic content still works (properties API)
curl https://e2e-test.vercel.app/api/properties

# Expected: Static content from database, dynamic API functional
```

## Final Validation Checklist
- [ ] CLI compiles and shows help: `npx tsx scripts/generate-site/index.ts --help`
- [ ] Data extraction works: Extract data for test account without errors
- [ ] Project generation works: Generate test project successfully  
- [ ] Generated project builds: `pnpm build` succeeds in generated project
- [ ] Code transformation works: Static queries return hardcoded data
- [ ] Dynamic queries preserved: Properties/testimonials still query database
- [ ] Environment variables set: Generated .env.local contains correct values
- [ ] Vercel deployment succeeds: CLI deployment completes without errors
- [ ] Custom domain configuration: Domain properly linked if provided
- [ ] Static content loads: Hero, about, footer show client-specific data
- [ ] Dynamic content works: Property search and listings functional
- [ ] Error handling works: Invalid account ID shows proper error message
- [ ] Cleanup option works: Local files removed when --keep-local not used

---

## Anti-Patterns to Avoid
- ❌ Don't modify the template project - only copy and transform
- ❌ Don't skip BigInt conversion for account IDs - SingleStore requires it
- ❌ Don't forget JSON.parse() fallbacks - missing data will break builds
- ❌ Don't preserve dynamic queries in transformation - properties.ts must stay dynamic
- ❌ Don't deploy without vercel login - authentication required
- ❌ Don't hardcode environment variables - use template .env values
- ❌ Don't skip build validation - broken generated projects are useless
- ❌ Don't ignore TypeScript errors - fix transformation to maintain types
- ❌ Don't forget to exclude large directories when copying (node_modules, .next)
- ❌ Don't create API routes - generated sites use server actions and queries

## Confidence Score: 9/10

This PRP provides comprehensive context including:
- ✅ Exact database schema and query patterns from codebase
- ✅ Detailed implementation guide with code examples
- ✅ External research on Next.js 15 App Router and Vercel CLI
- ✅ Progressive validation steps with executable commands
- ✅ Error handling strategies and common gotchas
- ✅ Clear task breakdown with pseudocode
- ✅ Integration points and environment requirements

The implementation should succeed in one pass with proper error handling and validation loops.


MAKE SURE WE MEET THE CRITERIA IN /Users/javierperezgarcia/Downloads/flexweb/public/claude/PRPs/explanations/static-site-generator-guide.md