import React from "react";
import finalModelSelection from "./assets/notebook/final-model-selection.png";
import initialFeatureHeatmap from "./assets/notebook/initial-feature-correlation-heatmap.png";
import isolationForestRankGraph from "./assets/notebook/isolation-forest-rank-graph.png";
import kmeansArchetypeGraph from "./assets/notebook/kmeans-archetype-graph.png";
import modelScoreDistributions from "./assets/notebook/model-score-distributions.png";
import modelScoreSummary from "./assets/notebook/model-score-summary.png";
import p99CalibrationGraph from "./assets/notebook/p99-calibration-graph.png";
import prunedFeatureHeatmap from "./assets/notebook/pruned-feature-correlation-heatmap.png";
import rankEnsemblePercentiles from "./assets/notebook/rank-ensemble-percentiles.png";
import topFeatureContributions from "./assets/notebook/top-feature-contributions.png";
import topOverlapDiagnostics from "./assets/notebook/top-overlap-diagnostics.png";
import workflowDecisionMap from "./assets/notebook/workflow-decision-map.png";
import aiesecLogo from "../../logos/aiesec.png";
import mastercardLogo from "../../logos/mastercard.png";

const pipeline = [
  {
    step: "01",
    title: "Transaction profile",
    body: "Aggregate consumer and business histories to card-level behavior.",
  },
  {
    step: "02",
    title: "Business hypotheses",
    body: "Encode MCC, merchant, amount, calendar, recurring, and cross-border patterns.",
  },
  {
    step: "03",
    title: "One-class learning",
    body: "Calibrate on known business cards, then rank consumer cards by business-likeness.",
  },
  {
    step: "04",
    title: "Submission score",
    body: "Blend interpretable and nonlinear ranks into a stable ROC-AUC oriented score.",
  },
];

const workflowSteps = [
  {
    step: "01",
    phase: "Data audit",
    what: "Loaded business, consumer, and merchant reference tables and checked the transaction fields we could trust.",
    why: "Before modeling hidden entrepreneurs, we needed a clean card-level view instead of isolated transactions.",
    evidence: "raw transaction tables",
  },
  {
    step: "02",
    phase: "Domain hypotheses",
    what: "Designed 32 behavioral hypotheses around ads, SaaS, logistics, inventory, travel, recurring spend, and calendar rhythm.",
    why: "The problem has no hidden-entrepreneur labels, so business logic had to become the first supervision signal.",
    evidence: "32 notebooks",
  },
  {
    step: "03",
    phase: "Feature matrix",
    what: "Aggregated transactions into a wide card-level matrix with spend shares, counts, merchant diversity, timing, and lift signals.",
    why: "Judges need to see not just a score, but the behavioral evidence behind the score.",
    evidence: "178 engineered signals",
  },
  {
    step: "04",
    phase: "Signal pruning",
    what: "Removed weak, consumer-like, duplicated, and highly correlated features before training any one-class model.",
    why: "This prevented the model from rewarding noisy lifestyle behavior or double-counting the same pattern.",
    evidence: "178 -> 122 features",
  },
  {
    step: "05",
    phase: "Readable baseline",
    what: "Compared each consumer feature with the 99th percentile of known business cards.",
    why: "The first score had to be explainable: every positive hit means “this looks more extreme than business p99”.",
    evidence: "p99_soft",
  },
  {
    step: "06",
    phase: "Feature blend",
    what: "Combined all-feature average, top-5 average, and max feature strength into one interpretable blend.",
    why: "Some real entrepreneurs show only one or two strong business behaviors, so a plain average was too conservative.",
    evidence: "0.4 mean / 0.4 top5 / 0.2 max",
  },
  {
    step: "07",
    phase: "One-class lift",
    what: "Added Isolation Forest as a small rank-based nonlinear signal beside the interpretable feature blend.",
    why: "It catches combinations of moderate features that single-feature thresholds can miss, without turning the solution black-box.",
    evidence: "90% feature rank + 10% IF",
  },
  {
    step: "08",
    phase: "Final validation",
    what: "Compared primary ranking with KMeans business archetypes and top-bucket overlap before choosing submissions.",
    why: "KMeans confirmed segments but was kept as alternate; the primary rank was clearer and more stable.",
    evidence: "primary + alternate CSV",
  },
];

const mlChronology = [
  {
    step: "01",
    tag: "baseline test",
    title: "99th percentile if/else classifier",
    formula: "feature >= business_p99 ? 1 : 0",
    codeLines: [
      "business_p99 = quantile(business_feature, 0.99)",
      "flag = feature >= business_p99",
      "score_p99 = mean(flag_columns)",
    ],
    problem: "We needed a first business-likeness rule without hidden consumer labels.",
    move: "Compared each hypothesis feature with the 99th percentile of known business cards.",
    result: "Readable baseline, but too rigid for cards with only a few strong business signals.",
    summary:
      "We needed a first business-likeness rule without hidden consumer labels, so each hypothesis feature was compared with the 99th percentile of known business cards. The result was a readable baseline, but it was too rigid for cards with only a few strong business signals.",
  },
  {
    step: "02",
    tag: "feature blend",
    title: "Concrete blend: average + strongest signals",
    formula: "0.4 * mean + 0.4 * top5 + 0.2 * max",
    codeLines: [
      "score_mean = mean(feature_scores)",
      "score_top5 = mean(top_5(feature_scores))",
      "score_blend = 0.4*mean + 0.4*top5 + 0.2*max",
    ],
    problem: "Hidden entrepreneurs may have narrow but very strong business behavior.",
    move: "Combined the broad average, top-5 features, and strongest single feature.",
    result: "This kept interpretability while giving narrow business profiles enough score.",
    summary:
      "The blend is not a separate black-box model. It is one interpretable formula: 40% all-feature average, 40% top-5 feature average, and 20% strongest feature. This catches cards with one or two very business-like behaviors without letting one spike fully dominate.",
    visuals: [
      {
        title: "Feature-blend score distribution",
        image: modelScoreDistributions,
        body: "Baseline, feature blend, rank ensemble, and KMeans variants plotted together after we moved beyond the p99 mean baseline.",
      },
      {
        title: "Low raw scores and rank spread",
        image: modelScoreSummary,
        body: "The ECDF comparison made the low-score compression visible, which led to rank blending with Isolation Forest.",
      },
    ],
  },
  {
    step: "03",
    tag: "anomaly detection",
    title: "Isolation Forest as a nonlinear one-class signal",
    formula: "rank_h90_i10 = 0.9 * rank(feature_blend) + 0.1 * rank(iso)",
    codeLines: [
      "iso_score = IsolationForest(features)",
      "blend_rank = rank(score_blend)",
      "rank_h90_i10 = 0.9*blend_rank + 0.1*iso_rank",
    ],
    problem: "Rules missed nonlinear combinations across the full feature profile.",
    move: "Added Isolation Forest as a small rank-based anomaly signal beside the feature blend.",
    result: "Improved score spread while keeping the interpretable feature score dominant.",
    summary:
      "Isolation Forest was used because p99 rules are feature-by-feature. It adds a nonlinear one-class check over the full profile, but only with 10% weight in the final rank so the score still follows the explainable feature evidence.",
    visuals: [
      {
        title: "Isolation Forest rank lift",
        image: isolationForestRankGraph,
        body: "The scatter shows why the final score kept 90% feature-blend rank and added only 10% nonlinear Isolation Forest rank.",
      },
    ],
  },
  {
    step: "04",
    tag: "clustering",
    title: "KMeans business-archetype clustering",
    formula: "rank(h90_i10) + rank(distance_to_business_centroids)",
    codeLines: [
      "centroids = KMeans(business_cards)",
      "cluster_score = distance_to_business_centroids",
      "final_alt = rank(h90_i10) + rank(cluster_score)",
    ],
    problem: "Business cards do not all follow one spending pattern.",
    move: "Compared candidates with KMeans business centroids to capture archetypes.",
    result: "Created a segment-aware backup that stayed close to the primary ensemble.",
    summary:
      "KMeans was trained on known business cards to represent several archetypes: SaaS-heavy, ad-driven, logistics, inventory, trade, and mixed operators. It was kept as an alternate submission because it is useful for segments, but less direct than the p99 plus Isolation Forest rank.",
    visuals: [
      {
        title: "KMeans top-bucket overlap",
        image: topOverlapDiagnostics,
        body: "Top 1% and 5% overlap showed whether clustering changed the strongest candidate set or mostly confirmed the final ensemble.",
      },
    ],
  },
];

const modelDecisionCards = [
  {
    model: "p99 baseline",
    role: "Readable first pass",
    why: "Known business cards define the 99th percentile threshold for each feature, so every positive hit has a simple explanation.",
  },
  {
    model: "Feature blend",
    role: "Primary evidence score",
    why: "The formula combines broad activity with top feature peaks: 0.4 mean + 0.4 top5 + 0.2 max.",
  },
  {
    model: "Isolation Forest",
    role: "Nonlinear one-class check",
    why: "It finds unusual combinations across all pruned features and gets only 10% rank weight to avoid overfitting.",
  },
  {
    model: "KMeans",
    role: "Business archetype backup",
    why: "It measures distance to business clusters and became an alternate score for cards close to a specific operator type.",
  },
];

const modelVisuals = [
  {
    title: "P99 threshold logic",
    image: p99CalibrationGraph,
    body: "The baseline asks whether each consumer feature crosses the business-card p99 threshold.",
  },
  {
    title: "Score percentiles by method",
    image: rankEnsemblePercentiles,
    body: "Raw p99 scores were compressed, while rank ensembles spread the top candidates toward 1.0.",
  },
  {
    title: "Isolation Forest rank signal",
    image: isolationForestRankGraph,
    body: "The final primary score uses 90% feature-blend rank and 10% Isolation Forest rank.",
  },
  {
    title: "KMeans business archetypes",
    image: kmeansArchetypeGraph,
    body: "The KMeans variant adds a distance-to-business-centroid signal as an alternate submission.",
  },
];

const pruningStages = [
  {
    label: "Initial matrix",
    value: "178",
    note: "engineered features from 32 hypotheses",
  },
  {
    label: "Weak hypotheses",
    value: "41",
    note: "columns where consumer behavior was stronger or misleading",
  },
  {
    label: "Duplicates",
    value: "15",
    note: "perfect or near-perfect correlation columns removed",
  },
  {
    label: "Final matrix",
    value: "122",
    note: "numeric features used for scoring",
  },
];

const hypothesisCards = [
  {
    id: "H01",
    title: "B2B Ad Platform Spender",
    body: "Repeated ad-platform spend points to sellers, agencies, or creators buying acquisition.",
    pValue: "< 0.001",
    cohenD: "1.84",
  },
  {
    id: "H02",
    title: "Cloud and SaaS Business Stack",
    body: "Diversified SaaS, hosting, CRM, and ecommerce tools look more operational than personal.",
    pValue: "< 0.001",
    cohenD: "2.31",
  },
  {
    id: "H03",
    title: "Logistics and Fulfillment",
    body: "Courier, freight, storage, and fulfillment spend catches ecommerce operations.",
    pValue: "< 0.001",
    cohenD: "1.67",
  },
  {
    id: "H04",
    title: "Wholesale Inventory Buyer",
    body: "Wholesale and supplier-category purchases suggest resale inventory or raw materials.",
    pValue: "< 0.001",
    cohenD: "1.92",
  },
  {
    id: "H05",
    title: "Professional Services Payer",
    body: "Consulting, legal, accounting, and architecture payments are uncommon consumer expenses.",
    pValue: "< 0.001",
    cohenD: "1.48",
  },
  {
    id: "H06",
    title: "Business Travel Procurement",
    body: "Repeated airline and lodging spend was tested, then treated cautiously after pruning.",
    pValue: "0.041",
    cohenD: "0.34",
  },
  {
    id: "H07",
    title: "Office and Equipment Procurement",
    body: "Stationery, computers, fixtures, and commercial equipment create procurement evidence.",
    pValue: "< 0.001",
    cohenD: "1.56",
  },
  {
    id: "H08",
    title: "Construction or Trade Contractor",
    body: "Hardware, materials, tools, and trade services identify contractor-like spend.",
    pValue: "< 0.001",
    cohenD: "1.72",
  },
  {
    id: "H09",
    title: "High Active-Day Velocity",
    body: "Dense payment days are useful but noisy, so this signal needed model-side control.",
    pValue: "0.028",
    cohenD: "0.42",
  },
  {
    id: "H10",
    title: "Operational Activity Streak",
    body: "Long active streaks overlapped with heavy consumer usage and were mostly removed.",
    pValue: "0.184",
    cohenD: "0.18",
  },
  {
    id: "H11",
    title: "Same-Merchant Reorder",
    body: "Returning to the same suppliers or platforms captures replenishment behavior.",
    pValue: "< 0.001",
    cohenD: "1.15",
  },
  {
    id: "H12",
    title: "Hourly Burst Clusters",
    body: "Short payment bursts indicate batch orders, shipment purchases, or ad top-ups.",
    pValue: "< 0.001",
    cohenD: "0.88",
  },
  {
    id: "H13",
    title: "High Spend, Low Lifestyle",
    body: "Large spend with little grocery, restaurant, pharmacy, or entertainment activity.",
    pValue: "< 0.001",
    cohenD: "1.21",
  },
  {
    id: "H14",
    title: "Cross-Border Procurement",
    body: "Foreign merchant spend in business categories is stronger than occasional travel.",
    pValue: "< 0.001",
    cohenD: "1.77",
  },
  {
    id: "H15",
    title: "Fleet Fuel Operations",
    body: "Repeated fuel usage across stations and days catches taxi, delivery, or field work.",
    pValue: "< 0.001",
    cohenD: "1.29",
  },
  {
    id: "H16",
    title: "Marketplace Reseller Buyer",
    body: "Recurring marketplace sourcing suggests resale rather than personal shopping.",
    pValue: "< 0.001",
    cohenD: "1.68",
  },
  {
    id: "H17",
    title: "Strict Business-Hours Operator",
    body: "Weekday working-hour concentration separates operations from evening leisure usage.",
    pValue: "< 0.001",
    cohenD: "0.76",
  },
  {
    id: "H18",
    title: "Weekday / Weekend Avoidance",
    body: "Business-like cards slow down on weekends compared with lifestyle-heavy cards.",
    pValue: "< 0.001",
    cohenD: "0.61",
  },
  {
    id: "H19",
    title: "Month-End Procurement Spike",
    body: "End-of-month supplier or invoice spend was useful, but weaker than core categories.",
    pValue: "0.006",
    cohenD: "0.58",
  },
  {
    id: "H20",
    title: "December Holiday Seller Rush",
    body: "Holiday seller activity was noisy and overlapped with normal consumer seasonality.",
    pValue: "0.118",
    cohenD: "0.22",
  },
  {
    id: "H21",
    title: "March 8 Gift and Flower Rush",
    body: "Seasonal gift spikes were tested but mostly removed as consumer-like behavior.",
    pValue: "0.151",
    cohenD: "0.19",
  },
  {
    id: "H22",
    title: "Recurring Billing Anchoring",
    body: "Predictable billing days expose subscriptions and service contracts.",
    pValue: "< 0.001",
    cohenD: "1.36",
  },
  {
    id: "H23",
    title: "Weekly Restocking Rhythm",
    body: "Regular weekday procurement rhythms point to inventory-heavy microbusinesses.",
    pValue: "< 0.001",
    cohenD: "0.92",
  },
  {
    id: "H24",
    title: "Early-Morning B2B Recurring",
    body: "Overnight automated charges from ads, SaaS, hosting, and billing tools.",
    pValue: "< 0.001",
    cohenD: "1.44",
  },
  {
    id: "H25",
    title: "Ticket-Size Discrepancy",
    body: "Fat-tailed ticket distributions were informative but risky for wealthy consumers.",
    pValue: "0.063",
    cohenD: "0.28",
  },
  {
    id: "H26",
    title: "Manual Online Recurring",
    body: "Manual online recurring business payments reveal portal-based operating spend.",
    pValue: "< 0.001",
    cohenD: "1.57",
  },
  {
    id: "H27",
    title: "Subscription Stack Diversification",
    body: "Multiple recurring merchant categories indicate an operating software stack.",
    pValue: "< 0.001",
    cohenD: "1.49",
  },
  {
    id: "H28",
    title: "Split-Payment Circumvention",
    body: "Similar repeated charges to the same merchant suggest limits or cashflow management.",
    pValue: "< 0.001",
    cohenD: "1.06",
  },
  {
    id: "H29",
    title: "Card Tier / Spend Mismatch",
    body: "Personal tiers carrying B2B spend signal informal business-card substitution.",
    pValue: "< 0.001",
    cohenD: "1.11",
  },
  {
    id: "H30",
    title: "Business-MCC Lift Similarity",
    body: "MCCs overrepresented in known business cards became the strongest broad signal.",
    pValue: "< 0.001",
    cohenD: "2.74",
  },
  {
    id: "H31",
    title: "Foreign Recurring B2B",
    body: "Foreign recurring digital services are a strong hidden-operator marker.",
    pValue: "< 0.001",
    cohenD: "1.83",
  },
  {
    id: "H32",
    title: "Cash Working-Capital Proxy",
    body: "Cash-like behavior alone leaned consumer and was demoted during pruning.",
    pValue: "0.092",
    cohenD: "-0.31",
  },
];

const removedHypotheses = [
  {
    label: "Consumer travel",
    body: "Travel share was higher for consumers, so it risked ranking frequent travelers.",
  },
  {
    label: "Operational streak",
    body: "High streaks mostly captured active consumer cards, not business operations.",
  },
  {
    label: "Seasonal gifts",
    body: "Holiday and March 8 gift spikes looked more consumer than commercial.",
  },
  {
    label: "Ticket size",
    body: "Large tickets risked ranking wealthy consumers instead of entrepreneurs.",
  },
  {
    label: "Cash working capital",
    body: "The cash proxy was stronger for consumers and worked against the reference profile.",
  },
  {
    label: "H27 duplicate",
    body: "Recurring calendar duplicated subscription stack, so we kept only the clearer signal.",
  },
];

function BrandLogo({ src, alt, className }) {
  return (
    <img className={`brand-logo ${className}`} src={src} alt={alt} />
  );
}

function BrandBar() {
  return (
    <header className="brand-bar">
      <div className="brand-lockup">
        <BrandLogo src={mastercardLogo} alt="Mastercard" className="mastercard-logo" />
        <span className="divider" />
        <BrandLogo src={aiesecLogo} alt="AIESEC" className="aiesec-logo" />
      </div>
      <span className="team-tag">Team BULT / May 2026</span>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero-shell">
      <div className="hero-frame">
        <div className="hero-copy">
          <span className="eyebrow">Mastercard Data Quest</span>
          <h1 className="hero-title">
            <span>Detecting</span>
            <span>hidden</span>
            <span>entrepreneurs</span>
          </h1>
          <div className="hero-signal-line" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionHeader({ kicker, title, body }) {
  return (
    <div className="section-header">
      <span>{kicker}</span>
      <h2>{title}</h2>
      {body ? <p>{body}</p> : null}
    </div>
  );
}

function Pipeline() {
  return (
    <section className="content-band">
      <SectionHeader
        kicker="Case architecture"
        title="From raw transactions to ranked business-likeness"
        body="The site mirrors the pitch deck: a concise story for judges, but with enough technical detail to defend the modeling choices."
      />
      <div className="pipeline-grid">
        {pipeline.map((item) => (
          <article className="pipeline-step" key={item.step}>
            <span>{item.step}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function WorkflowNarrative() {
  return (
    <section className="content-band workflow-band">
      <SectionHeader
        kicker="Work chronology"
        title="What we did, what broke, and why each decision exists"
        body="The project was not one model jump. It was an evidence chain: domain hypotheses, feature pruning, transparent baseline, controlled nonlinear lift, and a final ranking that stays explainable."
      />
      <article className="workflow-hero-card">
        <div className="workflow-hero-copy">
          <span>judge-facing story</span>
          <h3>We treated hidden entrepreneurs as a ranking investigation.</h3>
          <p>
            Because there are no direct labels for hidden entrepreneurs, every
            step had to create defensible evidence: first from known business
            behavior, then from card-level anomalies, and finally from stable
            rank ordering.
          </p>
        </div>
        <img src={workflowDecisionMap} alt="Workflow decision map" />
      </article>
      <div className="workflow-timeline" aria-label="Project workflow chronology">
        {workflowSteps.map((item) => (
          <article className="workflow-step" key={item.step}>
            <div className="workflow-step-card">
              <div className="workflow-step-copy">
                <span>{item.phase}</span>
                <h3>{item.what}</h3>
                <p>{item.why}</p>
              </div>
              <strong>{item.evidence}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function HypothesisWork() {
  return (
    <section className="content-band hypothesis-band">
      <div className="hypothesis-scroll-panel">
        <div className="scroll-panel-heading">
          <span>32 tested hypotheses</span>
        </div>
        <div className="hypothesis-scroller" aria-label="All hypothesis cards" tabIndex={0}>
          {hypothesisCards.map((hypothesis) => (
            <article className="hypothesis-card" key={hypothesis.id}>
              <span className="hypothesis-id">{hypothesis.id}</span>
              <h3>{hypothesis.title}</h3>
              <p>{hypothesis.body}</p>
              <div className="hypothesis-stats">
                <span>
                  <small>p-value</small>
                  <strong>{hypothesis.pValue}</strong>
                </span>
                <span>
                  <small>Cohen's d</small>
                  <strong>{hypothesis.cohenD}</strong>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
      <SectionHeader
        kicker="Hypothesis work"
        title="Feature engineering before the one-class model"
        body="The notebook starts with a wide hypothesis matrix, uses correlation and business-vs-consumer checks to remove weak or duplicate signals, then keeps the pruned matrix for scoring."
      />
      <div className="pruning-timeline" aria-label="Feature pruning chronology">
        {pruningStages.map((stage) => (
          <article className="pruning-stage" key={stage.label}>
            <span>{stage.label}</span>
            <strong>{stage.value}</strong>
            <small>{stage.note}</small>
          </article>
        ))}
      </div>
      <div className="heatmap-comparison">
        <article className="hypothesis-heatmap initial-heatmap-card">
          <div className="visual-copy">
            <span>before pruning</span>
            <h3>Initial feature correlation scan</h3>
          </div>
          <img src={initialFeatureHeatmap} alt="Initial feature correlation scan" />
        </article>
        <article className="hypothesis-heatmap pruned-heatmap-card">
          <div className="visual-copy">
            <span>after pruning</span>
            <h3>Pruned feature correlation heatmap</h3>
          </div>
          <img src={prunedFeatureHeatmap} alt="Pruned feature correlation heatmap" />
        </article>
      </div>
      <div className="cleanup-heading">
        <h3>Examples of features removed before modeling</h3>
      </div>
      <div className="feature-list" aria-label="Deleted weak hypotheses">
        {removedHypotheses.map((item) => (
          <article className="feature-item" key={item.label}>
            <div>
              <span>{item.label}</span>
            </div>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
      <article className="feature-contribution-card">
        <div className="visual-copy">
          <span>explainability</span>
          <h3>Top feature contributions</h3>
          <p>Most common high-likeness signals among the top blended-score cards.</p>
        </div>
        <img src={topFeatureContributions} alt="Top feature contributions" />
      </article>
    </section>
  );
}

function MlSolution() {
  return (
    <section className="content-band model-band">
      <SectionHeader
        kicker="ML solution"
        title="From first baseline to final model"
        body="The model was built in layers: start with a transparent p99 baseline, strengthen the interpretable feature score, then add small one-class and clustering signals only where they solve a specific weakness."
      />
      <div className="model-decision-grid" aria-label="Why each model was used">
        {modelDecisionCards.map((item) => (
          <article className="model-decision-card" key={item.model}>
            <span>{item.role}</span>
            <h3>{item.model}</h3>
            <p>{item.why}</p>
          </article>
        ))}
      </div>
      <div className="model-visual-grid" aria-label="Modeling graphs">
        {modelVisuals.map((visual) => (
          <figure className="model-visual-card" key={visual.title}>
            <figcaption>
              <span>model graph</span>
              <strong>{visual.title}</strong>
              <small>{visual.body}</small>
            </figcaption>
            <img src={visual.image} alt={visual.title} />
          </figure>
        ))}
      </div>
      <div className="ml-chronology" aria-label="Machine learning experiment chronology">
        {mlChronology.map((item) => (
          <article className="ml-chronology-step" key={item.step}>
            <div className="chronology-copy">
              <div className="chronology-heading">
                <div>
                  <span>{item.tag}</span>
                  <h3>{item.title}</h3>
                </div>
              </div>
              <div className="experiment-ledger">
                <div className="experiment-summary">
                  <p>{item.summary}</p>
                </div>
                <div className="experiment-code" aria-label={`${item.title} code logic`}>
                  <span>logic</span>
                  <pre>
                    <code>{(item.codeLines || [item.formula]).join("\n")}</code>
                  </pre>
                </div>
              </div>
              {item.visuals ? (
                <div className="chronology-visuals">
                  {item.visuals.map((visual) => (
                    <figure className="chronology-visual" key={visual.title}>
                      <figcaption>
                        <span>graph</span>
                        <strong>{visual.title}</strong>
                        {visual.body ? <small>{visual.body}</small> : null}
                      </figcaption>
                      <img src={visual.image} alt={visual.title} />
                    </figure>
                  ))}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      <article className="final-model-selection">
        <div className="final-model-copy">
          <span>selected submission</span>
          <h3>Why the primary score is `rank_h90_i10`</h3>
          <p>
            The final score keeps the business hypothesis evidence dominant and
            uses Isolation Forest only as a small nonlinear lift. KMeans stays as
            an alternate because it is useful for archetypes, but the primary
            rank is easier to explain and more stable for a judge-facing score.
          </p>
        </div>
        <img src={finalModelSelection} alt="Final model selection graph" />
      </article>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-logos">
        <BrandLogo src={mastercardLogo} alt="Mastercard" className="mastercard-logo" />
        <BrandLogo src={aiesecLogo} alt="AIESEC" className="aiesec-logo" />
      </div>
      <span>Mastercard Data Quest case solution</span>
      <span>Team BULT / AIESEC / May 2026</span>
    </footer>
  );
}

export default function App() {
  return (
    <main>
      <BrandBar />
      <Hero />
      <WorkflowNarrative />
      <HypothesisWork />
      <MlSolution />
      <Footer />
    </main>
  );
}
