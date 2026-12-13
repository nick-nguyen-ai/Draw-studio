// Run from the repository root with the four pinned packages on NODE_PATH.
const fs = require("node:fs"),
  path = require("node:path"),
  { Resvg } = require("@resvg/resvg-js");
const aws = path.join(
  path.dirname(require.resolve("aws-icons/package.json")),
  "icons",
);
const sets = ["logos", "simple-icons"].map((s) =>
  require("@iconify-json/" + s + "/icons.json"),
);
const out = [],
  images = {};
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const names = {
  SageMaker: "SageMaker",
  ElasticDisasterRecovery: "AWS DRS",
  ElementalAppliancesSoftware: "Elemental Appliances",
  SecurityIncidentResponse: "Security Response",
  ServerlessApplicationRepository: "Serverless App Repo",
  ManagedServiceforApacheFlink: "Managed Apache Flink",
  ManagedServiceforPrometheus: "Managed Prometheus",
  ReservedInstanceReporting: "Reserved Instances",
  SimpleStorageService: "S3",
  SimpleStorageServiceGlacier: "S3 Glacier",
  ElasticKubernetesService: "EKS",
  ElasticContainerService: "ECS",
  ElasticContainerRegistry: "ECR",
  ElasticBlockStore: "EBS",
  VirtualPrivateCloud: "VPC",
  SimpleNotificationService: "SNS",
  SimpleQueueService: "SQS",
  SimpleEmailService: "SES",
  IdentityandAccessManagement: "IAM",
  KeyManagementService: "KMS",
  ManagedStreamingforApacheKafka: "MSK",
  ManagedWorkflowsforApacheAirflow: "MWAA",
  ElasticLoadBalancing: "ELB",
  SystemsManager: "SSM",
  DatabaseMigrationService: "DMS",
  WebApplicationFirewall: "WAF",
  CloudDevelopmentKit: "CDK",
  CertificateManager: "ACM",
  SiteToSiteVPN: "Site-to-Site VPN",
  CommandLineInterface: "CLI",
  Route53: "Route 53",
  OpenSearchService: "OpenSearch",
  CloudWatch: "CloudWatch",
  EC2AutoScaling: "EC2 Auto Scaling",
  AgentCore: "AgentCore",
  BedrockAgentCore: "Bedrock AgentCore",
  ApplicationRecoveryController: "ARC",
  PrivateCertificateAuthority: "Private CA",
  XRay: "X-Ray",
  APIGateway: "API Gateway",
  CloudFormation: "CloudFormation",
  CloudTrail: "CloudTrail",
  SageMakerAI: "SageMaker AI",
  SecurityHub: "Security Hub",
  GuardDuty: "GuardDuty",
  DynamoDB: "DynamoDB",
  EventBridge: "EventBridge",
  ElastiCache: "ElastiCache",
  RedHatOpenShiftServiceonAWS: "ROSA",
  ManagementConsole: "Management Console",
  CloudFront: "CloudFront",
  DirectConnect: "Direct Connect",
};
const synonyms = {
  S3: "bucket object storage",
  EKS: "kubernetes k8s",
  ECS: "docker containers",
  Bedrock: "genai llm foundation models",
  "Bedrock AgentCore": "agent core agents runtime",
  "API Gateway": "apigw",
  SQS: "queue messaging",
  SNS: "pub sub notifications",
  ELB: "alb nlb load balancer",
  RDS: "relational database",
  Aurora: "relational database",
  DynamoDB: "ddb nosql database",
  EC2: "virtual machine compute",
  Lambda: "serverless function",
  IAM: "access roles identity",
  VPC: "network",
  CloudWatch: "logs metrics monitoring",
  KMS: "encryption keys",
  PostgreSQL: "postgres pgsql pgvector",
  Redis: "cache",
  OpenAI: "chatgpt gpt",
  Anthropic: "claude",
  Azure: "microsoft",
  AWS: "amazon web services",
  "Google Cloud": "gcp",
  ElastiCache: "redis memcached",
  "Step Functions": "sfn orchestration workflow",
  SageMaker: "ml machine learning",
  GuardDuty: "threat detection",
  OpenSearch: "search vector",
  "Route 53": "dns",
  MSK: "kafka streaming",
};
function put(o, svg) {
  if (!o.t || images[o.id] || o.t.length > 24) throw Error(o.id + " " + o.t);
  if (
    /<(script|foreignObject|image)\b|(?:xlink:)?href\s*=\s*["'](?!#)/i.test(svg)
  )
    throw Error(o.id);
  let r = new Resvg(svg, { font: { loadSystemFonts: false } });
  const size = o.type === "Brand" ? 112 : 80,
    rendered = new Resvg(svg, {
      fitTo: { mode: r.width > r.height ? "width" : "height", value: size },
      font: { loadSystemFonts: false },
    }).render();
  if (!rendered.pixels.some((v, i) => i % 4 === 3 && v > 50))
    throw Error("Blank " + o.id);
  images[o.id] = rendered.asPng().toString("base64");
  out.push(o);
}
const buckets = [
  [
    "Databases",
    5,
    /Aurora|MemoryDB|Neptune|DynamoDB|RDS|Redshift|OracleDatabase|DocumentDB|Timestream|ElastiCache|Keyspaces/,
  ],
  [
    "Storage",
    5,
    /SimpleStorage|S3|FSx|ElasticBlockStore|EFS|Backup|StorageGateway|FileCache/,
  ],
  [
    "Identity",
    15,
    /Identity|Cognito|Directory|Certificate|SecretsManager|KeyManagement|CloudHSM|VerifiedPermissions/,
  ],
  [
    "Security",
    8,
    /GuardDuty|WAF|Shield|Inspector|Security|Firewall|Macie|Detective|Artifact|Audit|Signer|Cryptography/,
  ],
  [
    "Monitoring",
    11,
    /CloudWatch|CloudTrail|Grafana|Prometheus|XRay|Telemetry|HealthDashboard/,
  ],
  [
    "Messaging",
    12,
    /EventBridge|Queue|Notification|Kinesis|Streaming|AmazonMQ|SimpleEmail|Firehose/,
  ],
  ["Workflows", 1, /StepFunctions|Workflow|AppFlow/],
  [
    "AI and ML",
    4,
    /SageMaker|Bedrock|Textract|Comprehend|Rekognition|Transcribe|Neuron|Nova|Lex$|AmazonQ$|Polly|Translate|Personalize|Kendra|Learning|Lookout|FraudDetector|Forecast|Monitron|AugmentedAI|PyTorch|TensorFlow/,
  ],
  [
    "Analytics",
    4,
    /Athena|Glue|OpenSearch|EMR|LakeFormation|DataZone|Flink|DataExchange|QuickSuite/,
  ],
  [
    "Network",
    9,
    /Route53|VPC|PrivateCloud|Gateway|VPN|DirectConnect|CloudFront|CloudWAN|LoadBalanc|PrivateLink|GlobalAccelerator|AppMesh|CloudMap/,
  ],
  [
    "Compute",
    9,
    /EC2|Lambda|ElasticBeanstalk|Container|Fargate|Kubernetes|EKS|ECS|AppRunner|Batch|Lightsail|Outposts|OpenShift|Compute/,
  ],
  [
    "Delivery",
    10,
    /Code|CloudFormation|DevelopmentKit|Amplify|AppConfig|CloudShell|Composer|CommandLine/,
  ],
];
for (let [dir, type] of Object.entries({
  "architecture-service": "Service",
  resource: "Resource",
  category: "Category",
  "architecture-group": "Group",
})) {
  for (let file of fs
    .readdirSync(path.join(aws, dir))
    .filter((f) => f.endsWith(".svg"))
    .sort()) {
    let svg = fs.readFileSync(path.join(aws, dir, file), "utf8"),
      stem = file.slice(0, -4),
      base = stem.replace(/^(Amazon|AWS)/, "");
    let title = svg.match(/<title>(.*?)<\/title>/)?.[1] || "";
    let full = title
      ? title
          .split("/")
          .pop()
          .replace(/^(Arch|Res)_/, "")
          .replace(/_(32|48|64)\b/, "")
          .replace(/_(32|48|64)_/, " ")
          .replace(/[_-]/g, " ")
      : stem
          .replace(/([a-z])([A-Z])/g, "$1 $2")
          .replace(/^(Amazon|AWS)(?=\S)/, "$1 ")
          .replace("APIGateway", "API Gateway");
    full = full
      .replaceAll("&amp;", "&")
      .replace("Sage Maker", "SageMaker")
      .replace(/\s+/g, " ")
      .trim();
    let [group, k] = buckets.find(([, , re]) => re.test(stem)) || ["Other", 9];
    let t = names[base] || full.replace(/^(Amazon|AWS) /, "");
    if (type === "Resource") {
      group = (title.split("/")[1] || "Other").replaceAll("-", " ");
      if (title.includes("_"))
        t = title
          .split("/")
          .pop()
          .replace(/_48$/, "")
          .split("_")
          .pop()
          .replaceAll("-", " ");
    }
    if (t.length > 24)
      t = t
        .replace(/Application/g, "App")
        .replace(/Management/g, "Mgmt")
        .replace(/Service$/, "")
        .trim();
    if (t.length > 24) t = t.slice(0, 23).trimEnd() + "…";
    let id = "aws-" + type.toLowerCase() + "-" + clean(stem);
    put(
      {
        id,
        t,
        full,
        type,
        group,
        k,
        aliases: synonyms[t] || "",
        source: dir + "/" + file,
      },
      svg,
    );
  }
}
const services = out
  .filter((e) => e.type === "Service")
  .sort((a, b) => b.id.length - a.id.length);
for (const e of out.filter((e) => e.type === "Resource")) {
  const parent = services.find((s) =>
    e.id
      .slice("aws-resource-".length)
      .startsWith(s.id.slice("aws-service-".length)),
  );
  if (parent) {
    e.parent = parent.t;
    e.k = parent.k;
  }
  if (e.t === "App Load Balancer") e.aliases = "alb";
  if (e.t === "Network Load Balancer") e.aliases = "nlb";
}
const map = {
  "Vue.js": "vue",
  AWS: "aws",
  Azure: "microsoft-azure",
  "C++": "cplusplus",
  "C Sharp": "c-sharp",
  "VS Code": "visual-studio-code",
  R: "r-lang",
  Go: "go",
  "Power BI": "microsoft-power-bi",
  PowerPoint: "microsoft-powerpoint",
  SharePoint: "microsoft-sharepoint",
  "Google Gemini": "google-gemini",
  "Weights and Biases": "weightsandbiases",
  "HashiCorp Vault": "vault",
  Cassandra: "apache-cassandra",
  "Mistral AI": "mistral-ai",
  "Azure DevOps": "azure-devops",
  "Red Hat OpenShift": "openshift",
  "IntelliJ IDEA": "intellij-idea",
  Windows: "microsoft-windows",
  xAI: "xai",
};
const norm = clean;
const rows = [];
for (let line of fs
  .readFileSync("tools/technology/brands.txt", "utf8")
  .trim()
  .split("\n")) {
  let [group, k, all] = line.split("|");
  for (let t of all.split(",")) {
    let id = norm(map[t] || t),
      found = false;
    for (let [i, s] of sets.entries()) {
      let key = [
        id + "icon",
        id,
        norm(t) + "icon",
        norm(t),
        id.replace(/^apache/, ""),
      ]
        .map((n) => Object.keys(s.icons).find((l) => norm(l) == n))
        .find(Boolean);
      if (!key) continue;
      let v = s.icons[key],
        svg =
          '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' +
          (v.width || s.width || 24) +
          " " +
          (v.height || s.height || 24) +
          '">' +
          v.body.replaceAll("currentColor", "#202124") +
          "</svg>";
      rows.push({ group, k: +k, t, key, i, svg });
      found = true;
      break;
    }
    if (!found) throw Error(t);
  }
}
for (let { group, k, t, key, i, svg } of rows) {
  let id = "brand-" + clean(key);
  put(
    {
      id,
      t,
      full: t,
      type: "Brand",
      group,
      k,
      aliases: synonyms[t] || "",
      source: ["logos", "simple-icons"][i] + "/" + key,
    },
    svg,
  );
}
fs.writeFileSync(
  "technology/catalog.js",
  "const technologyEntries = " + JSON.stringify(out, null, 1) + ";\n",
);
for (let [i, type] of ["Service", "Resource", "Brand", "Group"].entries()) {
  let chunk = Object.fromEntries(
    out
      .filter(
        (o) => type === o.type || (type === "Group" && o.type === "Category"),
      )
      .map((o) => [o.id, images[o.id]]),
  );
  fs.writeFileSync(
    "technology/" + type.toLowerCase() + ".js",
    "Object.assign(technologyImages," + JSON.stringify(chunk, null, 1) + ");\n",
  );
  console.log(type, Object.keys(chunk).length);
}
