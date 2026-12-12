# GUILD
## Complete Project Specification
### Product Vision, Requirements, Technical Architecture and Development Roadmap

| Document property | Details |
|---|---|
| Product name | Guild (working name) |
| Document version | 1.0 |
| Product status | Pre-development |
| Product category | Project-first social platform |
| Initial target market | Independent software developers |
| Primary platform | Web |
| Backend language | Python |
| Backend framework | Django |
| Frontend architecture | Django Templates + HTMX |
| Primary database | PostgreSQL |
| Architecture | Modular monolith |
| Initial release | Guild v0 |
| Development strategy | Validate, build, release, measure, expand |

---

# PART I: PRODUCT DEFINITION

# 1. Executive Summary

## 1.1 What is Guild?

Guild is a project-first social platform designed for independent software developers, indie hackers, open-source contributors, and people who build software products.

It provides developers with a permanent, publicly accessible home for their projects.

Users can create project pages, connect GitHub repositories, publish development logs, showcase releases, share technical progress, receive feedback, and build an audience around individual projects.

Visitors can discover projects, explore their development histories, and follow updates without necessarily creating a Guild account.

The platform combines project presentation, automated development activity, creator-authored documentation, and lightweight social interaction into one experience.

Guild is not intended to replace GitHub, X, LinkedIn, or existing developer tools.

It is intended to complement them by providing something they do not collectively offer in a single project-centred experience: a public, continuously maintained history of a software project that can independently attract and retain an audience.

## 1.2 Product Vision

To become a discovery and collaboration ecosystem where software projects have their own identities, histories, audiences, and communities.

Guild should make it easier for people to discover what is being built, understand how it is progressing, and connect with the people behind it.

## 1.3 Product Mission

Give every software project a place where its identity, development history, progress, and audience can exist independently of the developer's personal social media presence.

## 1.4 Product Thesis

Independent software developers already generate valuable information through their development activities.

Repositories contain releases, version tags, changelogs, project metadata, and other structured signals.

Developers also produce human-authored material such as technical explanations, development logs, project announcements, retrospectives, and demonstrations.

Guild brings these sources together.

The platform automatically reflects relevant repository activity while allowing creators to add context and communicate directly with an interested audience.

The intention is to reduce the effort required to maintain a public project presence.

## 1.5 Core Positioning

> GitHub is where people who already know your project go. A Guild page is for people who don't yet: a public, followable project history that works without an account.

## 1.6 The Three Fundamental Concepts

Guild must distinguish between three separate dimensions of a project.

**Existence**

The project has a permanent identity, description, owner, public page, and associated information.

**Activity**

The project has observable development activity, such as releases, changelog changes, version tags, and repository updates.

**Participation**

The creator or other people actively interact with the project through development logs, comments, follows, subscriptions, and other contributions.

These dimensions must never be treated as interchangeable.

A repository can have activity without its owner writing a development log.

A project can exist without recent development.

A project can receive audience engagement without its creator publishing anything new.

Guild must represent these conditions accurately.

## 1.7 Core Product Principles

1. **Project-first:** Projects are first-class entities, not simply posts attached to user profiles.
2. **Zero-maintenance floor:** Connected repositories should provide useful automated activity without requiring manual publishing.
3. **Human context:** Automated activity and creator-authored updates must remain distinguishable.
4. **Explicit publishing:** Connecting a repository does not automatically publish a public project.
5. **Public accessibility:** Public project pages must be readable without registration.
6. **Low-friction following:** Visitors can subscribe through email or RSS without creating accounts.
7. **Creator ownership:** Project owners control publication, descriptions, and integrations.
8. **Authentic activity:** Guild must not manufacture project activity or misrepresent creator participation.
9. **Useful analytics:** Creators should understand whether people are discovering and following their work.
10. **Incremental engineering:** The initial architecture must support future development without introducing unnecessary infrastructure.

---

# 2. The Problem Guild Solves

## 2.1 Fragmented Project Identity

Developers currently distribute information about their projects across several platforms.

A typical independent developer may use:

- GitHub for source code and repository activity.
- X for development updates and social distribution.
- LinkedIn for professional visibility.
- Dev.to for technical articles.
- A personal website for project presentation.
- Discord or Reddit for discussions.
- Product Hunt for product launches.

Each platform serves a different purpose.

The result is that a project's identity and history become fragmented.

A visitor might find a repository but know nothing about its development history.

Someone might discover a development update but have difficulty locating the actual product.

A finished project might appear in a portfolio without revealing the process behind it.

Guild aims to connect those pieces around one persistent project identity.

## 2.2 Maintaining Public Project Pages Is Work

Traditional portfolio websites require manual maintenance.

Developers must update descriptions, screenshots, project status, release information, and other details themselves.

Most developers do not consistently maintain these pages.

Guild reduces this burden by retrieving relevant information from connected public GitHub repositories.

## 2.3 Existing Developer Platforms Are Not Primarily Project-Audience Platforms

GitHub excels at source code management and developer collaboration.

Social networks excel at distributing short-form content.

Publishing platforms excel at distributing articles.

Guild focuses on the project itself.

A Guild project has its own page, timeline, followers, subscriptions, discussions, and development history.

The project becomes the centre of the experience rather than merely one item in a creator's profile.

## 2.4 The Audience Problem

Developers frequently share work but lack a dedicated way to build a lasting audience around individual projects.

A social media post can disappear in a timeline.

A repository watcher is not necessarily interested in receiving broader project stories.

A portfolio visitor may never return after the initial visit.

Guild introduces project-specific following through:

- Registered Guild accounts.
- Anonymous email subscriptions.
- RSS feeds.

This allows people to maintain an interest in a project independently of their interest in its creator.

---

# 3. Target Audience and Initial Market

## 3.1 Initial Target Audience

Guild v0 will focus on independent software builders.

The initial market includes:

- Indie hackers.
- Solo developers.
- Independent SaaS builders.
- Open-source maintainers.
- Developers building personal software products.
- Small software teams.
- Students developing substantial independent applications.
- Developers building tools, frameworks, libraries, APIs, and other software.

The first release is not intended to target every category of creator.

Future product expansion may include designers, researchers, musicians, writers, and other creative disciplines.

However, the initial vocabulary, interface, positioning, and acquisition strategy must be designed around software development.

## 3.2 User Personas

### A. The Independent Builder

Builds applications, tools, or products independently.

Needs:

- A public project page.
- An easier way to showcase work.
- Automatic project activity.
- Development documentation.
- Feedback.
- Project followers.
- External visibility.

### B. The Open-Source Maintainer

Maintains public repositories and releases software.

Needs:

- Automated release history.
- Project documentation.
- A presentable project identity.
- Better discovery outside GitHub.
- A way to attract interested users and contributors.

### C. The Student Developer

Builds academic, personal, and experimental software.

Needs:

- A public project portfolio.
- A place to document development.
- Exposure to other developers.
- Feedback on real projects.
- A record of completed work.

### D. The Project Visitor

Discovers a project through an external link, search engine, social media post, or another Guild project.

Needs:

- A clear explanation.
- Relevant screenshots.
- Current project information.
- Development history.
- A way to follow updates.
- No mandatory registration to read or subscribe through RSS.

## 3.3 Initial User Acquisition

The first users should be recruited from existing developer communities.

Potential acquisition channels:

- Indie hacker communities.
- Open-source communities.
- GitHub projects.
- Developer communities on X.
- Technical newsletters.
- University developer groups.
- Software-building communities.
- Personal developer networks.

Initial growth should be founder-led.

The objective is not to attract thousands of registrations immediately.

The objective is to recruit a small group of developers who publish real projects and provide meaningful feedback.

---

# 4. Product Positioning and Competitive Landscape

Guild should not position itself as a replacement for existing platforms.

It should provide an additional layer of value.

| Platform or category | Main strength | Guild's proposed distinction |
|---|---|---|
| GitHub | Source code, releases, discussions, repository collaboration | Public project storytelling and discovery beyond existing repository visitors |
| X | Social distribution and short-form conversations | Persistent project-centred development history |
| LinkedIn | Professional identity and networking | Project-specific audiences and development activity |
| Dev.to | Technical publishing | Technical content connected to actual projects |
| Indie Hackers | Founder and builder discussions | Structured project pages and automated development information |
| Personal portfolios | Presentation of completed work | Continuously maintained project pages |
| Beamer / AnnounceKit / Olvy | Product announcements and changelog publishing | Project identity combined with discovery and following |
| Dribbble | Visual portfolio and work showcases | Living software projects rather than primarily static creative work |

The existence of these products means Guild cannot depend on feature imitation as its differentiation.

Its potential advantage must come from the combination of:

- Project-centred identity.
- Automatic repository integration.
- Public development histories.
- Anonymous project following.
- Creator analytics.
- Project-specific audiences.
- A community of independent builders.

The long-term defensibility is expected to come from creator culture, project histories, and relationships rather than from the underlying technology stack.

---

# PART II: PRODUCT SCOPE AND FUNCTIONAL REQUIREMENTS

# 5. Product Architecture at the Feature Level

Guild should initially be organized around these core product systems:

1. Accounts and developer profiles.
2. Project creation and management.
3. GitHub integration.
4. Project activity and development logs.
5. Social interaction.
6. Project following.
7. Email and RSS subscriptions.
8. Project discovery.
9. Creator analytics.
10. Notifications.
11. Moderation.
12. Platform administration.

The systems must be designed to work together without requiring every feature to launch simultaneously.

---

# 6. User Accounts and Authentication

## 6.1 Account Registration

Users must be able to create an account using an email address and password.

Initial functionality:

- Email registration.
- Email verification.
- Login.
- Logout.
- Password recovery.
- Password changes.
- Session management.
- Account deactivation.
- Account deletion.
- Data export.

GitHub may be used as an optional authentication provider and repository integration.

Connecting GitHub must remain a separate authorization decision from ordinary Guild registration.

## 6.2 Authentication Requirements

- Passwords must be securely hashed.
- Email verification is required before public publishing.
- Login endpoints must be rate-limited.
- Password recovery must use time-limited, single-use tokens.
- Sessions must be revocable.
- OAuth state must be validated.
- Integration tokens must never appear in ordinary API responses or application logs.

## 6.3 Account Deletion

Account deletion must trigger a controlled process.

When a verified deletion request is accepted:

1. Revoke active sessions.
2. Revoke external integrations where supported.
3. Immediately unpublish the user's projects.
4. Disable associated email subscription delivery.
5. Stop future repository synchronization.
6. Schedule deletion of eligible account content after a 30-day recovery period.
7. Notify project subscribers once that the project is no longer available.
8. Remove or anonymize associated comments according to the published deletion policy.

During the recovery period, project pages and private information remain inaccessible to ordinary visitors.

The platform must clearly explain which records may be retained temporarily for security, fraud prevention, legal obligations, or operational integrity.

## 6.4 Data Export

Users must be able to request an export containing their available account information.

The export should include:

- Profile information.
- Owned projects.
- Creator-authored development logs.
- Comments.
- Relevant project settings.
- Account preferences.
- Subscription and following relationships associated with the account.
- External integration references, without exposing secrets.

Exports should be generated securely and made available through an expiring download link.

---

# 7. Developer Profiles

Each registered user receives a public developer profile.

## 7.1 Profile Fields

- Display name.
- Unique username.
- Biography.
- Profile image.
- Optional cover image.
- Optional location.
- Website.
- External links.
- Public GitHub profile link, when enabled.
- Account creation date.
- Profile visibility.

Dedicated skill endorsements and elaborate reputation scoring are excluded from v0.

Project technology tags provide the initial technical discovery information.

## 7.2 Profile Layout

A profile contains:

- Personal information.
- Published projects.
- Recent project activity.
- External links.
- Basic project-related information.

The profile should support visitors who want to discover the developer behind a project without replacing the project page itself.

---

# 8. Project Creation and Management

## 8.1 Projects as First-Class Entities

Every project must have its own identity independent of its owner's personal profile.

A project must have its own:

- URL.
- Description.
- Visual identity.
- Publication state.
- Repository connection.
- Activity timeline.
- Development logs.
- Followers.
- Email subscriptions.
- RSS feed.
- Discussions.
- Analytics.

## 8.2 Project Fields

- Project name.
- Project slug.
- Tagline.
- Full description.
- Logo or cover image.
- Primary category.
- Technology tags.
- Development status.
- Creator.
- Optional website.
- Optional documentation.
- Optional GitHub repository.
- Creation date.
- Publication date.
- Last update date.

## 8.3 Project Categories

Initial categories:

- Web applications.
- Mobile applications.
- Developer tools.
- APIs and backend systems.
- Artificial intelligence and machine learning.
- Open-source libraries.
- Cybersecurity.
- Games and game development.
- Desktop software.
- Infrastructure and systems.
- Experimental software.
- Other.

The category catalogue should be configurable.

## 8.4 Development Status

Supported statuses:

- Planning.
- In development.
- Active.
- Maintenance.
- Completed.
- Archived.

GitHub's archived status should be represented separately from the creator's chosen project status.

The platform must not silently overwrite a creator's status because a repository becomes archived.

## 8.5 Project Visibility

Two initial publication states:

**Draft**

Only the project owner can access the project management interface and content.

**Published**

The project has a publicly accessible page and can appear in discovery.

Connecting a GitHub repository never automatically publishes a project.

## 8.6 Project Publishing Process

1. User creates a project.
2. User enters the name and description.
3. User selects a category.
4. User adds technology tags.
5. User optionally connects GitHub.
6. Guild retrieves eligible repository information.
7. User reviews imported information.
8. User previews the public page.
9. User explicitly publishes.

## 8.7 Project Publishing Limit

The initial launch limit is three published projects per account.

This is intended to encourage deliberate project publishing and avoid portfolio dumping.

The limit must be configurable through administration.

A project should not become publicly discoverable simply because a repository has been connected.

## 8.8 Project Slugs

Project URLs must use human-readable slugs.

Example:

`guild.example/projects/neuralflow`

Once a slug is published, it should remain stable.

If the creator changes the project slug:

- The previous slug is recorded.
- A redirect record is created.
- Previous URLs return HTTP 301 where appropriate.
- The new URL becomes canonical.
- Existing external links continue to resolve.

---

# 9. Public Project Pages

Public project pages are the most important part of Guild.

They must work independently of the social network and remain useful to visitors who have never registered.

## 9.1 Page Structure

### Project Header

Contains:

- Project logo.
- Project name.
- Tagline.
- Creator information.
- Development status.
- Technology tags.
- GitHub repository link.
- Follow controls.

### Project Overview

Contains:

- Long description.
- Screenshots.
- Project website.
- Documentation.
- Selected resources.
- Main capabilities.

### Repository Information

When connected, display:

- Repository name.
- Repository owner.
- Primary language.
- Language distribution.
- Stars.
- Forks.
- Contributor statistics where available.
- Latest release.
- Last synchronization.
- Repository status.

### Development Timeline

Contains:

- Published releases.
- Version tags.
- Changelog entries.
- Aggregated repository activity.
- Creator-authored development logs.
- Milestones and announcements.

### Discussion

Contains:

- Project comments.
- Replies.
- Reactions.
- Links to relevant development logs.

### Creator Information

Contains:

- Creator profile link.
- Other published projects.
- Public external links.

## 9.2 Zero-Maintenance Requirement

A connected public repository must provide useful project information without requiring the creator to manually publish updates.

When eligible activity occurs during the preceding seven days, the page must reflect that activity.

Examples:

- A new release.
- A new version tag.
- An updated changelog.
- Relevant repository activity.

The page must not invent activity when the repository has been idle.

A project with no recent repository activity should display its actual last activity date.

A project without a connected repository should clearly display that it is manually maintained.

## 9.3 Activity Presentation

Automated activity must be visibly distinguished from creator-authored content.

Suggested labels:

- Repository release.
- Changelog updated.
- Repository activity.
- Development log.
- Milestone.
- Creator announcement.

Guild must not present automatically imported release information as a manually written development log.

## 9.4 GitHub Attribution

Repository-derived information should display an appropriate GitHub attribution and link.

The platform should identify GitHub as the source of repository information rather than imply that GitHub endorses Guild.

Brand and attribution requirements should be reviewed before launch.

---

# 10. GitHub Integration

GitHub integration is one of the core value propositions of Guild.

It provides initial content supply without requiring creators to change their development habits.

## 10.1 Initial Integration Strategy

Guild v0 will use scheduled polling rather than repository webhooks.

Initial polling frequency:

Every 2–4 hours, subject to rate limits, backoff, and operational conditions.

The initial pilot is expected to involve approximately 20–50 public repositories.

Polling is deliberately selected because:

- It avoids requiring repository administration permissions.
- It avoids installing webhooks.
- It does not require a continuously reachable webhook endpoint.
- It simplifies initial deployment.
- It is sufficient for the initial freshness objective.
- It reduces the number of moving parts during validation.

GitHub App webhooks may be introduced later if repository volume or freshness requirements justify them.

## 10.2 Permissions

The initial integration must use the minimum permissions required for:

- GitHub account identity.
- Public repository discovery.
- Public repository information.
- Public release information.
- Public changelog retrieval.

Private repository access is excluded from v0.

Guild must not request repository administration permissions to install webhooks.

Where public repository data can be retrieved through public GitHub API endpoints, do not request broader repository scopes merely for convenience.

## 10.3 Repository Ownership

For the initial integrated publishing workflow, a connected repository should belong to the authenticated GitHub user.

This prevents users from presenting another developer's project as their own.

Organization-owned repositories and more complex contributor authorization can be supported in a later GitHub App integration.

Manual Guild projects without connected GitHub repositories remain permitted.

## 10.4 Repository Connection Workflow

1. User connects their GitHub account.
2. Guild verifies the GitHub identity.
3. User selects an eligible public repository.
4. Guild retrieves repository metadata.
5. Guild imports the README and relevant information.
6. User edits and reviews the proposed project page.
7. User publishes the project.

Only one primary GitHub repository is required per project in v0.

## 10.5 Imported Repository Information

Initial fields:

- GitHub repository ID.
- Repository owner.
- Repository name.
- Repository description.
- Repository URL.
- Default branch.
- Primary programming language.
- Language distribution.
- Stars.
- Forks.
- Contributor statistics where available.
- Published releases.
- Version tags.
- Recognized changelog files.
- Repository activity timestamps.
- Archived status.

## 10.6 Changelog Detection

Initial recognized filenames:

- `CHANGELOG.md`
- `CHANGES.md`
- `HISTORY.md`

Detection must be configurable.

The platform should preserve relevant release and changelog information as normalized project activity.

## 10.7 Commit Noise Policy

Individual commits must not automatically become public social posts.

Commit activity may be used internally for:

- Aggregate activity calculations.
- Last activity indicators.
- Project maintenance statistics.

The public timeline should prioritize:

- Releases.
- Version changes.
- Changelog updates.
- Meaningful aggregated activity.
- Creator-authored development logs.

## 10.8 Synchronization

Synchronization must support:

- Initial synchronization.
- Scheduled polling.
- Conditional requests using ETags where supported.
- Retry with exponential backoff.
- Rate-limit awareness.
- Manual synchronization.
- Duplicate prevention.
- Synchronization status reporting.

A failed synchronization must not create fabricated activity.

## 10.9 Repository Lifecycle Management

Guild must account for changes to connected repositories.

### Repository becomes private

If GitHub explicitly reports that the repository is private:

- Suspend public project publication.
- Immediately suppress repository-derived content.
- Remove the project from public discovery.
- Remove it from the public sitemap.
- Stop associated RSS publication.
- Stop future subscriber notifications.
- Notify the owner.
- Require owner review before republishing.

### Repository becomes inaccessible

A repository returning 403, 404, or another access failure must be treated as unavailable until resolved.

The system must not automatically assume that a repository has been deleted.

When accessibility is lost:

1. Suppress potentially sensitive repository-derived information.
2. Mark the integration as `access_lost`.
3. Temporarily restrict the public project page.
4. Retry synchronization.
5. Notify the owner.
6. If the repository remains inaccessible after 24 hours, unpublish the project.
7. Notify subscribers once with a neutral project-unavailability message.

The owner may reconnect or resolve the issue before permanent removal.

### Repository is renamed

Use the immutable GitHub repository ID to resolve the repository.

Update its name and external URL without creating a duplicate Guild project.

The existing Guild project URL remains unchanged.

### Repository is transferred

Update repository information where it remains publicly accessible.

Flag the ownership change for review.

Do not silently transfer the Guild project owner.

### Repository is archived

Keep the public project available.

Show the repository's archived status.

Stop presenting the repository as actively maintained.

Do not override the creator's project status.

### Repository is deleted or remains unavailable

If the repository cannot be accessed after the grace period:

- Keep repository-derived content suppressed.
- Unpublish the affected project.
- Notify the creator.
- Notify active email subscribers once.
- Provide the creator with a recovery path where possible.

Because an inaccessible repository may be private or deleted, Guild must not claim deletion without sufficient evidence.

## 10.10 Future Webhook Integration

Webhooks are excluded from v0.

A later GitHub App integration may introduce:

- Installation-based repository authorization.
- Webhook signature verification.
- Event delivery deduplication.
- Replay protection.
- Retry processing.
- Event routing.
- Scoped permissions.

This should happen only when the polling architecture becomes measurably insufficient.

---

# 11. Project Activity and Development Logs

## 11.1 Two Different Sources of Activity

Guild must support two distinct sources.

### Automated activity

Imported from connected GitHub repositories.

Examples:

- New release.
- New version tag.
- Changelog change.
- Aggregated repository activity.

### Human-authored activity

Published directly by the creator.

Examples:

- Development progress.
- Technical explanations.
- Experiments.
- Milestones.
- Retrospectives.
- Announcements.

The system must preserve this distinction in storage, display, and analytics.

## 11.2 Development Log Structure

Each development log contains:

- Title.
- Body.
- Author.
- Project.
- Update type.
- Optional attachments.
- Publication date.
- Modification date.
- Publication state.

Supported formatting:

- Headings.
- Paragraphs.
- Lists.
- Code blocks.
- Inline code.
- Links.
- Images.

Markdown should be supported.

## 11.3 Development Log Example

**Day 14: Reworking the authentication architecture**

Today I replaced the previous authentication implementation with a new token flow.

The biggest issue was session invalidation. I also discovered that two API endpoints were accepting requests without correctly verifying resource ownership.

I've fixed both and added authorization tests.

Next, I'm working on device-based session management.

This is the type of content Guild should encourage.

## 11.4 Meaningful Update Definition

A meaningful update is an explicitly published, creator-authored development log, milestone, retrospective, or release announcement containing substantive information.

These do not qualify:

- Raw commits.
- Imported releases.
- Automated repository summaries.
- Comments.
- Reactions.
- Edited timestamps.
- Duplicate content.
- Test submissions.

The distinction is essential when measuring human creator participation.

---

# 12. Social Interaction

Guild requires a lightweight social layer.

It should support project conversations without becoming a full social messaging platform.

## 12.1 Supported Interactions

- Project following.
- Likes or simple reactions.
- Comments.
- Nested replies.
- Editing one's own comments.
- Deleting one's own comments.
- Reporting inappropriate content.

## 12.2 Authentication Requirements

Reading public content does not require registration.

The following actions require a Guild account:

- Commenting.
- Replying.
- Reacting.
- Following through an authenticated account.

Email and RSS following are handled separately and do not require account creation.

## 12.3 Comment Moderation

The system must provide:

- Spam prevention.
- Comment reporting.
- Basic rate limiting.
- Author editing and deletion.
- Administrative review.
- Appropriate handling of deleted projects.

Direct messaging is excluded from v0.

---

# 13. Project Following, Email Subscriptions and RSS

Low-friction following is one of Guild's major differentiators.

## 13.1 Authenticated Following

Registered users can follow projects.

This relationship allows them to:

- View followed projects.
- Receive configured notifications.
- See followed project activity in their account.
- Manage their followed projects.

Each user may follow a project only once.

## 13.2 Anonymous Email Following

Visitors can subscribe to project updates using only their email addresses.

### Subscription Workflow

1. Visitor enters email address.
2. Guild validates the address format and request.
3. Guild sends a verification email.
4. Subscriber confirms the subscription.
5. Subscription becomes active.
6. Subscriber receives configured project notifications.
7. Subscriber can unsubscribe at any time.

### Requirements

- Double opt-in.
- No account requirement.
- One-click unsubscribe.
- Secure verification tokens.
- Duplicate subscription prevention.
- Subscription management.
- Rate limiting.
- CAPTCHA or equivalent abuse prevention.
- Email address encryption.
- Normalized email hashes for duplicate detection.

Project owners must never receive direct access to subscriber email addresses.

## 13.3 Subscription Merge

When an email subscriber later creates a Guild account, the platform may connect the subscription to that account only after the user successfully verifies the same email address.

The process must:

- Verify the address.
- Match the existing subscription.
- Associate the subscription with the account.
- Create the authenticated project-follow relationship.
- Preserve valid email notification preferences.
- Avoid duplicate subscriptions.

Different email addresses must never be merged based only on an unverified claim.

## 13.4 RSS Feeds

Every public project receives an RSS feed.

The feed supports:

- Public project updates.
- Full-text creator-authored development logs.
- Release information.
- Relevant changelog entries.
- Publication timestamps.
- Canonical project links.

RSS feeds must not expose private or unpublished information.

RSS subscriptions are anonymous.

Guild must not claim to know how many people follow an RSS feed unless an actual, reliable measurement exists.

RSS feeds should use stable URLs and standard feed autodiscovery metadata.

---

# 14. Project Discovery

The initial discovery system should prioritize relevance and transparency.

## 14.1 Search

Users should be able to search by:

- Project name.
- Description.
- Category.
- Technology tags.
- Creator username.

## 14.2 Filters

Initial filters:

- Category.
- Technology.
- Recently published.
- Recently updated.
- Recently released.
- Development status.

## 14.3 Discovery Sections

The Discover page may contain:

- Recently published projects.
- Recently active projects.
- Recently released projects.
- Selected featured projects.
- Projects by category.

## 14.4 Search Implementation

Start with PostgreSQL full-text search and appropriate database indexes.

Do not introduce OpenSearch or a separate search service until actual query volume and requirements justify it.

Advanced semantic recommendations are excluded from v0.

## 14.5 Discovery Integrity

- Only published projects are discoverable.
- Restricted projects must never appear.
- Archived projects must display their status.
- Unpublished projects must not enter the sitemap.
- Public search must respect all visibility and moderation rules.

---

# 15. Creator Analytics

Creator analytics provide the recurring value that encourages developers to return.

The platform should help creators understand whether people are interested in their work.

## 15.1 Initial Metrics

- Total project page views.
- Estimated unique visitors.
- New email subscriptions.
- Authenticated project followers.
- Views over time.
- Referral sources.
- Share-link attribution.
- Most-viewed development logs.
- GitHub synchronization health.
- Repository activity.

## 15.2 Traffic Attribution

Examples of referral categories:

- GitHub.
- X.
- Reddit.
- LinkedIn.
- Personal websites.
- Direct.
- Other external referrals.

Guild should support UTM-style campaign parameters and unique share links.

## 15.3 Privacy-Conscious Analytics

Guild should not depend on invasive cross-site tracking.

Requirements:

- Avoid unnecessary personal information.
- Do not expose visitor identities to creators.
- Use first-party, pseudonymous identifiers where appropriate.
- Respect applicable consent requirements.
- Provide analytics opt-out mechanisms where required.
- Avoid long-term storage of raw IP addresses.
- Retain raw visitor events for a limited period.

## 15.4 Raw and Aggregated Data

Raw analytics events should initially be retained for 90 days.

Daily aggregates should be retained for long-term project reporting, subject to the platform's data deletion policy.

## 15.5 Analytics Presentation

The creator should be able to see:

**Overview**
- Views.
- Unique visitor estimates.
- Followers.
- Subscribers.

**Traffic**
- Referral sources.
- External sharing performance.
- Traffic over time.

**Content**
- Most-viewed development logs.
- Most-viewed project sections where measurable.

**Repository**
- Synchronization status.
- Last successful sync.
- Latest release.
- Recent repository activity.

---

# 16. Weekly Creator Digest

Guild should send a weekly email summarizing the performance of a creator's projects.

This is a core retention feature.

## 16.1 Digest Contents

- Project views.
- Estimated unique visitors.
- New email subscribers.
- New authenticated followers.
- Main traffic sources.
- Most-viewed development logs.
- Repository activity.
- New comments.
- Synchronization issues.

## 16.2 Example

**Your weekly Guild report**

NeuralFlow received:

- 43 project views.
- 28 estimated unique visitors.
- 6 new email subscriptions.
- 4 new authenticated followers.

Top referral sources:

- GitHub.
- X.
- Direct visits.

Your repository had new activity this week.

## 16.3 Digest Controls

Creators can:

- Enable or disable digests.
- Select a delivery preference.
- Manage notification preferences.
- Unsubscribe from non-essential notifications.

Email opens must not be treated as a reliable primary measure of creator engagement.

---

# 17. Notifications

Initial notifications include:

- New comments.
- Comment replies.
- New project followers.
- Relevant subscription events.
- Repository synchronization failures.
- Weekly analytics digests.

Notifications may be delivered in-app or through email.

The system must not generate notifications for every raw repository event.

Notification preferences should be configurable.

---

# 18. Reporting and Moderation

Moderation must exist from the first public release.

## 18.1 Reporting

Users must be able to report:

- Projects.
- Development logs.
- Comments.
- User profiles.

A report includes:

- Reporter.
- Target object.
- Reason.
- Optional explanation.
- Submission date.
- Review status.
- Reviewer.
- Resolution date.

## 18.2 Initial Administration

Use Django Admin for moderation management.

Administrators should be able to:

- View reports.
- Inspect reported content.
- Remove inappropriate content.
- Restrict accounts.
- Unpublish projects.
- Record moderation actions.

A complex moderation platform is not required in v0.

---

# PART III: USER EXPERIENCE AND INTERFACE

# 19. Product Design Direction

Guild should have a modern, polished, premium software-product aesthetic.

The design should prioritize:

- Readability.
- Information hierarchy.
- Project presentation.
- Strong typography.
- Clear activity timelines.
- High-quality media display.
- Responsive behaviour.
- Minimal interaction friction.

A dark-first interface with restrained accent colours is a proposed starting direction.

The design must avoid becoming an excessively decorative cyberpunk dashboard.

Project content should remain the visual focus.

## 19.1 Core Navigation

Desktop navigation:

- Home.
- Discover.
- Projects.
- Following.
- Notifications.
- Dashboard.
- Profile.
- Settings.

For v0, Home and Following can be lightweight project activity views rather than elaborate algorithmic feeds.

## 19.2 Required Screens

1. Public landing page.
2. Registration.
3. Email verification.
4. Login.
5. Developer profile.
6. Project creation.
7. Project editing.
8. Public project page.
9. Project activity timeline.
10. Development log editor.
11. Project dashboard.
12. GitHub connection settings.
13. Repository selection.
14. Discover page.
15. Following page.
16. Analytics dashboard.
17. Notification area.
18. Account settings.
19. Administrative interface.

## 19.3 Public Landing Page

The landing page should explain the product immediately.

Suggested sections:

- Hero statement.
- Product explanation.
- Featured real projects.
- Project timeline demonstration.
- Benefits for independent developers.
- GitHub integration.
- Project following.
- Founding creator stories when available.
- Registration CTA.
- Footer.

## 19.4 Public Project Page Layout

The page should prioritize project identity and development activity.

Suggested hierarchy:

1. Project identity.
2. Project description.
3. Technology tags.
4. Repository information.
5. Latest release and recent activity.
6. Development timeline.
7. Project discussions.
8. Creator information.

The page must remain useful even when no comments or followers exist.

## 19.5 Creator Dashboard

The creator dashboard should focus on project management.

It should display:

- Published projects.
- Draft projects.
- Project activity.
- Repository synchronization health.
- Subscriber changes.
- Analytics summary.
- Account actions.

## 19.6 Responsive Design

Guild must support:

- Desktop browsers.
- Laptop screens.
- Tablets.
- Mobile browsers.

The public project page should be especially optimized for mobile visitors arriving through social media links.

A native mobile application is deferred.

---

# PART IV: TECHNICAL ARCHITECTURE

# 20. Architecture Philosophy

Guild v0 will use a modular monolith.

The objective is to establish clean domain boundaries without creating unnecessary deployment complexity.

The initial product does not require microservices.

The system should prioritize:

- Clear separation of business logic.
- Maintainable database relationships.
- Reliable background processing.
- Object-level authorization.
- Good performance.
- Testability.
- Simple deployment.
- Incremental extensibility.

Microservices should only be considered when measured system requirements justify them.

---

# 21. Technology Stack

## 21.1 Backend

**Python**

Primary programming language.

**Django**

Main backend framework.

Responsibilities:

- Routing.
- Authentication.
- ORM.
- Database migrations.
- Session management.
- Administrative interface.
- Business logic.
- Server-rendered pages.

## 21.2 Frontend

**Django Templates**

Primary rendering technology.

**HTMX**

Progressive interactions for:

- Following projects.
- Comment submissions.
- Replies.
- Loading additional content.
- Small dashboard updates.
- Form interactions.

A full JavaScript application framework is not required for v0.

## 21.3 Database

**PostgreSQL**

Primary relational database and source of truth.

Use:

- Foreign keys.
- Unique constraints.
- Check constraints.
- Appropriate indexes.
- Transactions.
- Full-text search.
- JSONB for genuinely flexible structured information.

## 21.4 Background Processing

**Celery**

Used for:

- Scheduled GitHub polling.
- Repository metadata synchronization.
- Email delivery.
- Weekly digest generation.
- Analytics aggregation.
- Data cleanup.
- Retention tasks.

**Redis**

Used for background task coordination and caching where required.

Do not cache everything by default.

## 21.5 Media Storage

Use S3-compatible object storage for:

- Project images.
- Profile images.
- Attachments.
- Generated social preview cards.

Do not store user uploads in executable application directories.

## 21.6 Deployment

Initial deployment components:

- Django web application.
- PostgreSQL.
- Celery worker.
- Celery scheduler.
- Redis.
- Object storage.
- Reverse proxy or managed hosting infrastructure.

The system should be containerized for consistent development and deployment.

## 21.7 Testing

Use:

- pytest or Django's testing framework.
- Model tests.
- Service tests.
- View tests.
- Authorization tests.
- Integration tests.
- Browser-level functional tests.
- GitHub integration tests using mocked responses.

---

# 22. Backend Application Structure

Initial Django applications:

| Application | Responsibility |
|---|---|
| accounts | Authentication and profiles |
| projects | Project creation, publication and ownership |
| activity | Project updates, logs and activity timelines |
| interactions | Comments, replies, follows and reactions |
| integrations | GitHub connections and synchronization |
| moderation | Reports and basic administrative enforcement |

Analytics, email subscriptions, and notifications may initially be implemented within the most appropriate existing modules.

They should only become separate Django applications when their complexity justifies it.

## 22.1 Proposed Repository Structure

```text
guild/
│
├── backend/
│   │
│   ├── config/
│   │   ├── settings/
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── celery.py
│   │
│   ├── apps/
│   │   ├── accounts/
│   │   ├── projects/
│   │   ├── activity/
│   │   ├── interactions/
│   │   ├── integrations/
│   │   └── moderation/
│   │
│   ├── common/
│   │   ├── permissions/
│   │   ├── storage/
│   │   ├── exceptions/
│   │   ├── pagination/
│   │   ├── validators/
│   │   └── utilities/
│   │
│   ├── templates/
│   │
│   ├── static/
│   │
│   ├── tests/
│   │
│   ├── requirements/
│   │
│   └── manage.py
│
├── infrastructure/
│   ├── docker/
│   ├── deployment/
│   └── monitoring/
│
├── docs/
│   ├── product/
│   ├── architecture/
│   ├── database/
│   ├── security/
│   └── operations/
│
├── scripts/
│
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

## 22.2 Architectural Rules

- Each application owns its business rules.
- Views should remain relatively thin.
- Business logic belongs in service-layer functions or domain-specific modules.
- Avoid circular app dependencies.
- Use transactions for operations involving multiple related records.
- External operations must not block ordinary user-facing requests unnecessarily.
- Background jobs must be idempotent where appropriate.
- Access control must be applied at the object level.
- Templates must not contain business logic.
- Database constraints should protect important invariants.

## 22.3 API Strategy

The primary v0 interface is server-rendered web pages.

HTMX interactions may return HTML fragments.

A full public REST API is not required initially.

This avoids building and maintaining a separate API layer before the product has a mobile client or external API consumers.

Stable internal service boundaries should still be maintained.

A versioned JSON API can be introduced later.

---

# 23. Database Architecture

PostgreSQL is the primary source of truth.

Use UUIDs for externally exposed entity identifiers.

Use database-level integrity constraints wherever practical.

## 23.1 User

Represents the account.

Fields:

- id.
- email.
- password.
- is_active.
- is_verified.
- date_joined.
- last_login.

Use a custom Django user model from the beginning.

## 23.2 Profile

Represents public developer identity.

Fields:

- id.
- user_id.
- username.
- display_name.
- bio.
- avatar.
- cover_image.
- location.
- website.
- external_links.
- visibility.
- created_at.
- updated_at.

Username must be unique.

## 23.3 GitHubAccountConnection

Represents the connected GitHub identity.

Fields:

- id.
- user_id.
- github_user_id.
- github_username.
- access_token.
- scopes.
- connected_at.
- last_validated_at.
- revoked_at.

Tokens must be encrypted.

## 23.4 Project

Fields:

- id.
- owner_id.
- name.
- slug.
- tagline.
- description.
- category.
- tags.
- status.
- logo.
- cover_image.
- website_url.
- documentation_url.
- publication_status.
- published_at.
- created_at.
- updated_at.
- archived_at.

The project owner is explicitly recorded.

## 23.5 RepositoryConnection

Fields:

- id.
- project_id.
- github_connection_id.
- repository_id.
- repository_owner.
- repository_name.
- default_branch.
- repository_url.
- sync_status.
- last_sync_at.
- last_successful_sync_at.
- last_activity_at.
- next_sync_at.
- etag.
- connected_at.
- disconnected_at.

The immutable GitHub repository identifier should be the primary external reference.

## 23.6 RepositorySnapshot

Stores the current known aggregate repository state.

Fields:

- id.
- repository_connection_id.
- star_count.
- fork_count.
- contributor_count.
- primary_language.
- language_distribution.
- latest_release_identifier.
- latest_release_date.
- pushed_at.
- archived_status.
- snapshot_created_at.

This table represents current state, not the entire repository history.

## 23.7 RepositoryEvent

Stores normalized repository activity records and synchronization information.

Fields:

- id.
- repository_connection_id.
- external_event_id.
- event_type.
- payload.
- processing_status.
- source_updated_at.
- received_at.
- expires_at.

Duplicate external events must be prevented.

Raw event records must be retained for 90 days initially.

## 23.8 ProjectUpdate

Represents a project timeline entry.

Fields:

- id.
- project_id.
- author_id.
- update_type.
- origin.
- title.
- body.
- external_url.
- external_reference.
- idempotency_key.
- published_at.
- created_at.
- updated_at.
- deleted_at.

Origin values:

- Creator.
- GitHub.

Imported release and changelog records must be preserved as structured project activity after raw repository events expire.

## 23.9 UpdateAttachment

Fields:

- id.
- update_id.
- storage_key.
- media_type.
- file_size.
- alt_text.
- created_at.

## 23.10 Comment

Fields:

- id.
- project_id.
- update_id.
- author_id.
- parent_comment_id.
- body.
- created_at.
- updated_at.
- deleted_at.

Use validated self-referencing relationships for replies.

## 23.11 ProjectFollow

Fields:

- id.
- project_id.
- user_id.
- created_at.

Enforce uniqueness on project_id and user_id.

## 23.12 EmailSubscription

Fields:

- id.
- project_id.
- user_id, nullable.
- email_encrypted.
- normalized_email_hash.
- verification_token_hash.
- status.
- subscribed_at.
- confirmed_at.
- unsubscribed_at.
- created_at.
- updated_at.

Prevent duplicate active subscriptions for the same project and normalized email address.

Do not expose email addresses through public interfaces.

## 23.13 ProjectViewEvent

Fields:

- id.
- project_id.
- visitor_key_hash.
- event_type.
- referrer_domain.
- attribution_source.
- share_campaign.
- device_category.
- occurred_at.
- expires_at.

Use pseudonymous, first-party visitor identifiers.

Avoid storing raw IP addresses as long-term analytics identifiers.

## 23.14 ProjectAnalyticsDaily

Fields:

- id.
- project_id.
- date.
- page_views.
- estimated_unique_visitors.
- email_subscriptions.
- authenticated_follows.
- external_referrals.
- direct_visits.
- other_referrals.

Enforce uniqueness on project_id and date.

## 23.15 Notification

Fields:

- id.
- user_id.
- notification_type.
- project_id.
- update_id.
- comment_id.
- payload.
- is_read.
- created_at.
- read_at.

## 23.16 Report

Fields:

- id.
- reporter_id.
- reported_user_id.
- project_id.
- update_id.
- comment_id.
- reason.
- explanation.
- status.
- reviewer_id.
- submitted_at.
- reviewed_at.

Use database checks to ensure an appropriate report target is present.

## 23.17 SlugRedirect

Fields:

- id.
- project_id.
- previous_slug.
- created_at.

Previous project slugs must remain unique and resolve to the current canonical project URL.

## 23.18 Deliberately Excluded Data Structures

Do not introduce the following in v0:

- Skill catalogue.
- Complex team-management tables.
- Community role systems.
- Reputation and scoring systems.
- Private repository permission hierarchies.
- Raw commit history.
- Marketplace entities.
- Billing and subscription plans.
- AI embedding storage.

These should be introduced only when required by implemented features.

---

# 24. Data Flow and Background Processing

## 24.1 GitHub Polling Flow

1. Scheduled job identifies repositories due for synchronization.
2. Repository connection is validated.
3. The repository is retrieved using its immutable GitHub ID.
4. Conditional API requests are made where supported.
5. Current repository metadata is updated.
6. Relevant releases, tags, and changelogs are examined.
7. New repository activity is identified.
8. Duplicate records are rejected.
9. Repository snapshots are updated.
10. Relevant public project timeline entries are created.
11. Synchronization status and timestamps are recorded.

## 24.2 Polling Frequency

Initial target:

Every 2–4 hours.

The scheduler must account for:

- GitHub API rate limits.
- Conditional requests.
- Failed responses.
- Exponential backoff.
- Randomized scheduling to avoid synchronized request bursts.

The 24-hour activity freshness objective must be measured independently.

## 24.3 Email Processing

Email operations should run asynchronously.

Background jobs include:

- Verification messages.
- Subscription confirmations.
- Subscriber notifications.
- Weekly digests.
- Password recovery.
- Account security notices.
- Bounce processing.
- Subscription cleanup.

## 24.4 Analytics Processing

Page events may be collected asynchronously or through lightweight application-level event handling.

Daily aggregate calculations should run on a schedule.

Raw event retention must be enforced automatically.

---

# PART V: PRIVACY, SECURITY AND OPERATIONS

# 25. Security Requirements

Guild handles personal information, public project information, private drafts, repository integrations, and email subscriptions.

Security must be built into the application from the beginning.

## 25.1 Authentication

- Secure password hashing.
- Email verification.
- Session management.
- Session revocation.
- CSRF protection.
- Rate limiting.
- Secure password recovery.
- Secure OAuth state handling.

## 25.2 Authorization

Every protected operation must verify the user's relationship with the requested resource.

Knowing an object ID or project slug must never grant access.

Examples:

- A user cannot edit another user's project.
- A user cannot view private drafts.
- A user cannot retrieve another creator's integration token.
- A user cannot modify another person's comment.
- A community or project role must never grant access outside its permitted scope.

## 25.3 GitHub Integration Security

- Use minimum required permissions.
- Encrypt credentials.
- Validate OAuth state.
- Never expose tokens in logs.
- Revoke connections when users disconnect.
- Use secure API requests.
- Avoid logging private integration responses unnecessarily.

Since v0 uses polling only, webhook signature verification is not a launch requirement.

If webhooks are introduced later, signature verification, replay protection, and idempotent event handling become mandatory.

## 25.4 File Upload Security

- Validate actual file content.
- Restrict supported formats.
- Enforce file-size limits.
- Scan uploads where supported.
- Store files outside executable directories.
- Use safe storage keys.
- Control access to private attachments.
- Generate temporary links where necessary.

Uploaded files must never be automatically executed.

## 25.5 Database Security

- Use environment-specific credentials.
- Restrict database network access.
- Apply appropriate database permissions.
- Back up production databases.
- Test restoration.
- Encrypt sensitive data where appropriate.
- Avoid exposing database errors to end users.

## 25.6 Administrative Security

- Protect administrative access.
- Use strong authentication.
- Restrict administrative permissions.
- Maintain audit records.
- Never expose administrative functions through ordinary user interfaces.
- Review sensitive operations.

---

# 26. Email Infrastructure and Deliverability

Email is a core part of Guild's product, not merely an implementation detail.

Email subscriptions, verification, password recovery, and weekly creator digests must be reliable.

## 26.1 Sending Identities

Use separate sending identities for:

**Transactional email**

- Account verification.
- Password recovery.
- Security notifications.
- Integration-related alerts.

**Project updates**

- Subscriber notifications.
- Creator digests.
- Project announcements.

The sending identities should be separated using appropriate domains or subdomains to reduce the risk of bulk-message reputation problems affecting essential account emails.

## 26.2 Domain Configuration

Before public email delivery:

- Configure SPF.
- Configure DKIM.
- Configure DMARC.
- Verify domain alignment.
- Validate DNS records.
- Test mail delivery across major mailbox providers.

## 26.3 Domain Warming

New sending domains should begin with low sending volumes.

Scale gradually based on:

- Delivery performance.
- Bounce rates.
- Complaint rates.
- Suppression rates.
- Provider feedback.

Do not immediately send large batches of project updates from a new domain.

## 26.4 Subscription Email

The initial email sent to an anonymous subscriber should contain only the subscription confirmation request.

It must not include promotional material.

Subscriptions are activated only after confirmation.

## 26.5 Bounce and Complaint Handling

The system must:

- Process delivery failures.
- Suppress invalid addresses.
- Process complaints.
- Prevent repeated delivery attempts to known invalid recipients.
- Monitor provider feedback.
- Pause affected campaigns when deliverability deteriorates.

Hard bounce and complaint thresholds should be configurable using the selected email provider's recommendations and applicable industry guidance.

## 26.6 Subscription Abuse Prevention

The anonymous subscription endpoint requires:

- Rate limiting.
- CAPTCHA or equivalent protection.
- Duplicate request detection.
- Secure verification tokens.
- Reasonable request limits.
- Monitoring for abusive signup patterns.

---

# 27. Privacy and Compliance Requirements

Before public release, Guild must have:

- Terms of Service.
- Privacy Policy.
- Account deletion procedure.
- Data export procedure.
- Copyright and takedown contact.
- Email subscription disclosure.
- Analytics disclosure.
- Cookie and consent handling where required.
- Clear GitHub integration disclosure.

The product should be designed with privacy principles such as data minimization and purpose limitation.

Applicable legal obligations must be reviewed for the markets in which Guild operates.

The presence of these documents and processes does not, by itself, guarantee compliance with every applicable privacy or consumer-protection law.

## 27.1 Copyright Takedown

Provide a monitored contact address for copyright complaints.

Create a basic process for:

1. Receiving complaints.
2. Acknowledging receipt.
3. Reviewing the reported content.
4. Temporarily restricting content where appropriate.
5. Recording the resolution.
6. Communicating with relevant parties.

---

# 28. Reliability and Monitoring

Guild must have operational visibility from the initial production release.

Required capabilities:

- Structured application logs.
- Error monitoring.
- Background task monitoring.
- Database health checks.
- GitHub synchronization monitoring.
- Email delivery monitoring.
- Backup monitoring.
- Deployment health checks.
- Resource usage monitoring.

## 28.1 Backup Policy

Back up production database data regularly.

Backups should be:

- Protected.
- Stored separately from the primary database.
- Periodically tested through restoration.
- Covered by a documented retention policy.

## 28.2 Background Job Reliability

Background jobs must support:

- Retries.
- Error recording.
- Idempotent processing where appropriate.
- Failure alerts.
- Dead-letter or failed-task inspection where supported.

## 28.3 Performance

Initial performance priorities:

- Fast server-rendered public pages.
- Efficient project page queries.
- Database indexing.
- Cursor pagination where activity grows.
- Object storage for media.
- Caching of expensive public information.
- Asynchronous repository synchronization.
- Efficient search.

Micro-optimizations and premature scaling work should be avoided.

---

# PART VI: DISTRIBUTION AND VALIDATION

# 29. Growth Strategy

Guild should not launch as a general social network.

It should begin with a small, focused group of independent software developers.

## 29.1 Founding Creators

Recruit an initial group of creators with real, active projects.

The goal is approximately 20–30 creators during the early live pilot.

Creators should be selected based on actual project activity rather than follower counts alone.

## 29.2 Founding Creator Offer

Potential benefits:

- Early product access.
- Featured project placement.
- Feedback opportunities.
- Founding creator recognition.
- Early access to new features.

Avoid paying people simply to create empty profiles.

## 29.3 Distribution Channels

Initial channels:

- GitHub.
- X.
- Indie hacker communities.
- Developer newsletters.
- Reddit communities where promotion is permitted.
- University developer groups.
- Personal developer websites.
- Direct recommendations.

## 29.4 Project Pages as Distribution Assets

Every project page must be easy to share.

The primary external sharing asset is its generated social preview card.

Creators should be able to share a URL that explains the project immediately.

The page must provide value even when the visitor is not a Guild member.

## 29.5 SEO Strategy

SEO infrastructure is included in the first web release.

However, organic search is not assumed to be a significant acquisition source during the earliest months.

SEO will take time to develop, particularly for a new domain.

The early acquisition strategy should prioritize creator-shared links and external project distribution.

---

# 30. Project Phase 0: Pre-development Validation

Guild must validate its central product hypothesis before building the full application.

## 30.1 Objective

Determine whether independent developers value a public project page enough to:

- Accept and use it.
- Share it voluntarily.
- Attract visitors.
- Receive email subscriptions.
- Want to maintain it.

## 30.2 Deliverables

Phase 0 consists of:

1. Five production-quality static project pages.
2. Five generated social preview cards.
3. A working email subscription form.
4. A real double-opt-in confirmation experience.
5. Basic privacy and subscription notices.
6. Creator interviews.
7. A measurement worksheet.
8. A launch and hosting checklist.

## 30.3 Static Project Pages

The five pages should use the actual intended Guild visual design.

They must not be placeholder mockups.

Each page should include:

- Project identity.
- Project description.
- Screenshots.
- Technology tags.
- Repository information where available.
- Development history.
- Release information.
- Email-follow form.
- Appropriate social metadata.

The five projects must be real projects supplied by participating creators, with permission to publish the material.

## 30.4 Email Capture

The email capture form must be functional.

A visitor enters an address.

The system sends a confirmation email.

After the visitor confirms, the subscription is recorded.

The page then displays a successful subscription state.

A static HTML implementation may use a managed double-opt-in provider or a minimal serverless endpoint.

The form must not falsely claim success before confirmation.

## 30.5 Measurement

Track:

- Page visits.
- Estimated unique visitors.
- Referral sources.
- Creator sharing behaviour.
- Email form submissions.
- Confirmed subscriptions.
- Subscription conversion.
- Creator feedback.

Separate creators' visits from outside visitor activity where practical.

## 30.6 Creator Interview Questions

Ask:

1. How do you currently present your projects?
2. Where do you share development updates?
3. Show me the last project you shared publicly.
4. How often do you update your portfolio?
5. What information about your project do you currently have to update manually?
6. What do you find frustrating about existing platforms?
7. Did you share your Guild page? What motivated you to share or not share it?
8. Did anyone subscribe or ask about the project?
9. Would you continue using the page without being reminded?
10. What would make the page more useful?
11. What would make you stop using it?

Avoid questions that encourage people to agree with the founder's assumptions.

Observe actual behaviour wherever possible.

## 30.7 Initial Positive Signals

- At least three of five creators voluntarily share their pages.
- Visitors outside the founders' immediate network submit genuine confirmed email subscriptions.
- Creators identify concrete value in having a dedicated project page.
- Pages provide useful information without requiring registration.
- Some visitors demonstrate interest in returning.

These thresholds are directional indicators from a small experiment, not statistically conclusive market validation.

## 30.8 Phase 0 Failure Conditions

If creators do not share the pages, investigate the project presentation and value proposition.

If visitors arrive but do not subscribe, investigate the follow proposition.

If creators like the page but do not want to maintain it, consider whether Guild should be primarily a project-publishing service rather than a social platform.

If no meaningful interest emerges after reasonable iteration, reconsider the initial product wedge before developing the backend.

---

# 31. Product Success Metrics

Guild must measure meaningful behaviour rather than vanity metrics alone.

## 31.1 Page Liveness Rate

Measures whether connected repositories with qualifying activity have that activity correctly reflected on Guild.

This is an automated product-quality metric.

## 31.2 Synchronization Freshness

Measures the percentage of active repository connections successfully synchronized within the required freshness window.

## 31.3 Human Development Activity

Measures manually published, substantive development logs.

Track:

- Number of publishing creators.
- Number of projects receiving updates.
- Updates per project.
- Returning authors.

Do not count automatically imported repository activity.

## 31.4 Audience Interest

Measure:

- Project visits.
- Estimated unique visitors.
- Confirmed email subscriptions.
- Authenticated follows.
- Referral sources.
- Returning visitors.

RSS readership remains unquantified unless a reliable measurement is available.

## 31.5 Creator Retention

A returning creator must perform a meaningful action.

Examples:

- Accesses analytics.
- Edits a project.
- Publishes an update.
- Responds to a comment.
- Shares the page.
- Resolves a repository connection issue.

Automated repository synchronization alone does not count as creator retention.

## 31.6 Collaboration Signals

Although formal collaboration tools are deferred, record early evidence of:

- Developers contacting project owners externally.
- Visitors asking to contribute.
- Contributors appearing on projects.
- Users discovering additional projects through existing creators.

These are useful signals for future product direction.

---

# 32. Pilot Validation Targets

The initial live pilot should aim for:

| Metric | Initial target |
|---|---:|
| Recruited creators | 30 |
| Published projects | 20 |
| Sustained active creators | At least 5 |
| Qualifying repository activity coverage | Tracked against eligible activity |
| Weekly human updates | Tracked separately |
| Creator sharing | Demonstrable voluntary sharing |
| Confirmed external subscriptions | Positive non-founder demand |
| Creator retention | Measurable four-week return behaviour |

These targets must be interpreted in context.

A small number of meaningful users is more valuable than a large number of inactive registrations.

## 32.1 Kill and Pivot Criteria

### Scenario A: Projects are created but not shared

Interpretation: The public artifact does not provide enough value.

Action: Improve project presentation, sharing, and creator benefits.

### Scenario B: Visitors view pages but do not subscribe

Interpretation: The project may attract curiosity without generating an ongoing relationship.

Action: Improve the following proposition and the value of project updates.

### Scenario C: Creators connect GitHub but never return

Interpretation: Automated synchronization solves maintenance but not creator retention.

Action: Improve analytics, referral reporting, and subscriber feedback.

### Scenario D: Guild becomes a static portfolio service

Interpretation: Project publishing works, but the social-network hypothesis remains unproven.

Action: Evaluate whether project following and discussions create sufficient additional value.

### Final Kill Rule

After two properly recruited pilot cohorts and reasonable product iterations, reconsider the initial wedge if creators do not publish real projects, share them, return to manage them, or attract external interest.

Do not endlessly expand the feature set to compensate for a failed core proposition.

---

# PART VII: DEVELOPMENT ROADMAP

# 33. Implementation Phases

Development is organized around working releases rather than an attempt to build the complete long-term ecosystem at once.

## Phase 0: Validation Kit

Estimated duration: One focused weekend.

Deliverables:

- Five static HTML project pages.
- Production-quality project-page design.
- Social preview images.
- Working double-opt-in email capture.
- Interview script.
- Measurement checklist.
- Hosting and launch checklist.

Exit condition:

Evidence that real creators value and share their project pages.

## Phase 1: Public Project Foundation

Estimated duration: 2–3 focused development weeks.

This phase starts with the public project page, not authentication.

### Initial walking skeleton

Build:

- Django application.
- Design system.
- Public project page.
- Server-side rendering.
- Seeded real project data.
- Responsive layout.
- Open Graph cards.
- Canonical URLs.
- Sitemap.
- Basic search-engine metadata.

This allows continuous iteration on Guild's highest-risk product artifact.

### Remaining Phase 1 development

- PostgreSQL integration.
- Custom user model.
- Authentication.
- Profiles.
- Project creation.
- Draft and published states.
- Project management.
- Image uploads.
- Project visibility.
- Project slugs and redirects.
- Administrative foundations.

Exit condition:

A developer can register, create a project, publish it, and share a working public page.

## Phase 2: GitHub and Automated Activity

Estimated duration: 2–3 focused development weeks.

Build:

- GitHub OAuth.
- Repository selection.
- Public repository import.
- Repository connection.
- Scheduled polling.
- Repository snapshots.
- Release ingestion.
- Tag ingestion.
- Changelog detection.
- Activity aggregation.
- Repository lifecycle handling.
- Synchronization monitoring.
- GitHub attribution.

Exit condition:

Connected public repositories provide meaningful automated project activity without requiring manual Guild publishing.

## Phase 3: Social Interaction

Estimated duration: 2–3 focused development weeks.

Build:

- Development logs.
- Comments.
- Replies.
- Reactions.
- Authenticated project following.
- Anonymous email subscriptions.
- RSS feeds.
- Subscription confirmation.
- Subscription management.
- Unsubscribe handling.
- Project discovery.
- Basic notifications.

Exit condition:

Visitors can become ongoing participants in the project ecosystem.

## Phase 4: Analytics and Retention

Estimated duration: 2–3 focused development weeks.

Build:

- Page view tracking.
- Referral attribution.
- Share-link tracking.
- Raw event retention.
- Daily analytics aggregation.
- Creator analytics.
- Subscriber reporting.
- Weekly creator digests.
- Email delivery monitoring.
- Digest preferences.

Exit condition:

Creators can observe the interest generated by their projects and have meaningful reasons to return.

## Phase 5: Conditional Expansion

No fixed duration.

Future features may include:

- Collaboration applications.
- Contributor management.
- Communities.
- Team workspaces.
- Advanced discovery.
- Mobile application.
- AI-assisted project summaries.
- Semantic search.
- Talent discovery.
- Organization accounts.
- Monetization.

These features are conditional on evidence of demand.

## 33.1 Development Time Assumptions

The initial estimates assume focused solo development.

They are planning ranges, not guaranteed delivery dates.

The 8–12-week estimate for Phases 1–4 may change based on:

- Actual implementation complexity.
- External service integration.
- Testing requirements.
- Hosting issues.
- Design iteration.
- Scope changes.
- The amount of time available for development.

The project should prioritize working increments over artificial deadlines.

---

# 34. Development Standards

Guild must have engineering standards from the beginning.

## Code Quality

- Consistent Python style.
- Clear module responsibilities.
- Type hints where appropriate.
- Validated input.
- Explicit error handling.
- Reusable domain services.
- Minimal duplicated business logic.

## Testing

Every major feature should include appropriate tests.

Particular attention should be given to:

- Authentication.
- Object-level authorization.
- Project ownership.
- Publication state.
- GitHub integration.
- Subscription lifecycle.
- Duplicate event prevention.
- Account deletion.
- Slug redirects.
- Private project visibility.

## Database

- Migrations must be committed.
- Production migrations must be reviewed.
- Foreign keys must be appropriate.
- Constraints must enforce important invariants.
- Database indexes must reflect real query patterns.
- Destructive schema changes require explicit review.

## Source Control

- Use meaningful commit messages.
- Use feature branches where appropriate.
- Keep the main branch deployable.
- Document significant architectural decisions.
- Never commit secrets or production credentials.

## Deployment

- Separate development and production configuration.
- Use environment variables for secrets.
- Perform database backups.
- Test migrations before deployment.
- Monitor deployment health.
- Maintain a rollback procedure.

---

# PART VIII: FUTURE PRODUCT EXPANSION

# 35. Long-Term Product Vision

Guild v0 establishes the project identity and audience foundation.

The larger product can grow into a creator and collaboration ecosystem.

The following systems are future possibilities, not v0 requirements.

## 35.1 Guild Communities

Developer-created communities organized around:

- Programming languages.
- Frameworks.
- Industries.
- Open-source projects.
- Technical interests.
- Development activities.

Potential features:

- Community membership.
- Moderators.
- Discussions.
- Shared resources.
- Events.
- Community challenges.
- Community project showcases.

## 35.2 Guild Collaboration

A system that connects developers with projects and opportunities.

Potential features:

- Collaboration listings.
- Project recruitment.
- Applications.
- Contributor matching.
- Project teams.
- Contributor histories.
- Team workspaces.

## 35.3 Guild Arena

A competition and challenge platform.

Potential features:

- Coding challenges.
- Hackathons.
- Team competitions.
- Project submissions.
- Evaluation.
- Leaderboards.
- Community competitions.

## 35.4 Guild Academy

A project-oriented learning ecosystem.

Potential features:

- Learning paths.
- Practical assignments.
- Mentorship.
- Project-based tutorials.
- Peer review.
- Learning communities.

## 35.5 Guild Market

A marketplace for digital products and creator services.

Potential offerings:

- Templates.
- Developer tools.
- Plugins.
- Digital assets.
- Software services.
- Mentorship.
- Paid project resources.

This system would require substantial additional work around payments, fraud prevention, refunds, disputes, and consumer protection.

## 35.6 Guild Talent

A talent discovery system connecting organizations with developers.

Potential functionality:

- Portfolio discovery.
- Verified work histories.
- Project contributions.
- Collaboration histories.
- Recruitment opportunities.
- Talent search.

## 35.7 Guild Live

A system for:

- Live project demonstrations.
- Workshops.
- Community presentations.
- Technical discussions.
- Launch events.

## 35.8 AI and Intelligence

AI may eventually assist with:

- Project summaries.
- Semantic discovery.
- Similar project identification.
- Collaboration suggestions.
- Changelog summaries.
- Discussion summaries.
- Content categorization.

AI should remain a supporting capability.

It is not Guild's primary differentiation.

Implementation should depend on real user needs and sufficient product data.

---

# 36. Monetization Strategy

Monetization is excluded from v0.

The first objective is to establish a useful product and understand user behaviour.

Potential future revenue models include:

## Guild Pro

Potential features:

- Enhanced analytics.
- Advanced profile customization.
- Custom project domains.
- Additional project capabilities.
- Expanded media storage.
- Enhanced documentation features.

## Guild Teams

Potential features:

- Multiple project administrators.
- Team profiles.
- Advanced permissions.
- Private team workspaces.
- Team analytics.
- Shared resources.

## Guild Marketplace

Potential revenue:

- Transaction fees.
- Creator services.
- Paid digital products.
- Premium resources.

## Sponsored Discovery

Potential opportunities:

- Clearly labeled sponsored projects.
- Sponsored developer opportunities.
- Sponsored community events.

Paid placements must remain visibly distinguishable from ordinary discovery results.

The platform should not compromise project discovery quality merely to sell ranking privileges.

---

# PART IX: PRODUCT RISKS AND MITIGATION

# 37. Principal Risks

## 37.1 Cold-Start Risk

**Problem:** A project platform without creators or projects provides limited value.

**Mitigation:**

- Launch with a specific developer audience.
- Recruit founding creators.
- Make individual project pages useful without a network.
- Use real project content.
- Validate creator sharing before full development.

## 37.2 Creator Supply Risk

**Problem:** Developers may not want to maintain another public presence.

**Mitigation:**

- Automatic GitHub synchronization.
- Zero-maintenance project activity.
- Analytics.
- Subscriber insights.
- Low-friction project setup.

## 37.3 Project Staleness

**Problem:** Empty or outdated pages can make Guild look abandoned.

**Mitigation:**

- Automatic repository activity.
- Accurate activity timestamps.
- Synchronization health monitoring.
- Explicit archived and stale states.
- No fabricated activity.

## 37.4 Privacy and Repository Lifecycle

**Problem:** A public repository may become private, inaccessible, transferred, or deleted.

**Mitigation:**

- Immutable repository IDs.
- Scheduled status checks.
- Automatic suppression of repository-derived information.
- Owner notification.
- Temporary publication restriction.
- Controlled unpublishing.

## 37.5 Email Deliverability

**Problem:** Poor sending reputation can undermine subscriptions and even essential account emails.

**Mitigation:**

- Separate sending identities.
- SPF, DKIM, DMARC.
- Domain warming.
- Double opt-in.
- Bounce handling.
- Complaint monitoring.
- Subscription abuse prevention.

## 37.6 Competition

**Problem:** Existing platforms already offer portions of the product.

**Mitigation:**

- Focus on the combined project identity experience.
- Prioritize project followability.
- Build useful repository automation.
- Develop creator analytics.
- Establish a distinctive developer community.

## 37.7 Technical Complexity

**Problem:** The platform could become too large for a solo developer.

**Mitigation:**

- Modular monolith.
- Six initial Django applications.
- Explicit v0 scope.
- No premature microservices.
- Deferred messaging and mobile applications.
- Incremental delivery.

## 37.8 Feature Overload

**Problem:** Guild may attempt to become GitHub, Discord, LinkedIn, and a marketplace simultaneously.

**Mitigation:**

Keep the initial product centred on:

1. People.
2. Projects.
3. Automated project activity.
4. Project audiences.
5. Meaningful discussion.

Everything else must support these foundations.

---

# PART X: LAUNCH REQUIREMENTS

# 38. Pre-launch Checklist

## Product

- [ ] Five Phase 0 project examples validated.
- [ ] Target audience confirmed.
- [ ] Product positioning tested.
- [ ] Public project page finalized.
- [ ] Publishing workflow implemented.
- [ ] Email following tested.
- [ ] RSS feeds validated.

## Engineering

- [ ] Production configuration separated from development.
- [ ] Database backups enabled.
- [ ] Database restoration tested.
- [ ] Object storage configured.
- [ ] Background workers monitored.
- [ ] GitHub polling tested.
- [ ] Synchronization failures handled.
- [ ] Account deletion tested.
- [ ] Data export tested.
- [ ] Permission boundaries tested.

## SEO and Distribution

- [ ] Canonical URLs configured.
- [ ] Sitemap generated.
- [ ] Robots directives tested.
- [ ] Open Graph metadata validated.
- [ ] Social preview images tested.
- [ ] Mobile project pages reviewed.
- [ ] Public pages are server-rendered.
- [ ] RSS discovery metadata present.

## Email

- [ ] SPF configured.
- [ ] DKIM configured.
- [ ] DMARC configured.
- [ ] Transactional and update sending identities separated.
- [ ] Double opt-in verified.
- [ ] Unsubscribe verified.
- [ ] Bounce processing enabled.
- [ ] Complaint monitoring enabled.
- [ ] Subscription endpoint rate-limited.
- [ ] Email content tested across major mailbox providers.

## Security and Compliance

- [ ] Terms of Service published.
- [ ] Privacy Policy published.
- [ ] Copyright takedown contact available.
- [ ] Account deletion procedure documented.
- [ ] Data export procedure available.
- [ ] File uploads validated.
- [ ] OAuth credentials protected.
- [ ] Administrative access restricted.
- [ ] Reporting functionality operational.

## Validation

- [ ] Founding creators recruited.
- [ ] Real projects published.
- [ ] External project sharing observed.
- [ ] Visitor analytics working.
- [ ] Confirmed subscriptions measured.
- [ ] Creator interviews completed.
- [ ] Initial product success signals assessed.

---

# 39. Definition of Done: Guild v0

Guild v0 is ready for its first public release when the following conditions are satisfied.

### Project Publishing

- A user can register and verify an account.
- A user can create a project.
- A user can publish a project.
- Public project pages work without authentication.
- Project visibility is enforced.
- Project slugs remain stable through redirects.
- Project information can be updated safely.

### Public Presentation

- Pages are server-rendered.
- Pages are responsive.
- Project images display correctly.
- Canonical metadata exists.
- Social previews work.
- Sitemaps contain eligible projects.
- Public content is accessible without JavaScript-dependent rendering.

### GitHub

- Users can connect GitHub.
- Eligible public repositories can be selected.
- Repository metadata is imported.
- Releases are synchronized.
- Changelogs are detected.
- Polling operates reliably.
- Rate limits are respected.
- Repository state changes are handled safely.
- GitHub attribution is present.

### Project Activity

- Automated and human activity remain separate.
- Development logs can be published.
- Imported release information is deduplicated.
- Project timelines remain correctly ordered.
- Repository activity is accurately represented.

### Following

- Authenticated users can follow projects.
- Anonymous visitors can subscribe through email.
- Double opt-in works.
- Unsubscribe works.
- RSS feeds are accessible.
- Full-text development logs appear in RSS.
- Email addresses are not publicly exposed.

### Analytics

- Project views are recorded.
- Referral attribution works.
- Email subscriptions are measurable.
- Creators can view analytics.
- Raw analytics data expires according to policy.
- Weekly digests work and can be disabled.

### Security

- Authentication is secure.
- Object-level authorization is tested.
- Private projects cannot be accessed anonymously.
- Uploads are validated.
- Integration secrets are protected.
- Account deletion and export work.
- Administrative actions are restricted.

### Operations

- Tests pass.
- Backups are configured.
- Restoration has been tested.
- Background tasks are monitored.
- Logging and error monitoring are operational.
- Email deliverability is monitored.
- Production configuration is secure.

### Product Validation

- Real creators have published real projects.
- Creators have shared project pages externally.
- Visitors have discovered projects.
- Anonymous email subscriptions have been confirmed.
- Automated project activity works.
- There is evidence of creators returning to manage their projects.

---

# 40. Final Product Definition

Guild v0 is a server-rendered project publishing and discovery platform for independent software developers.

It gives each software project a permanent public identity and combines GitHub-derived activity, creator-authored development logs, audience following, discussions, and creator analytics.

Its initial value does not depend on a large social network.

A developer should be able to publish a project and receive something useful immediately.

A visitor should be able to discover that project and follow its progress without registering.

A creator should be able to understand whether people are interested in their work.

Guild's development strategy is based on three foundational assumptions:

**First:** Developers value a permanent, presentable home for their software projects.

**Second:** Automatic repository synchronization can make those pages useful without demanding constant manual content creation.

**Third:** Visitors will care enough about individual projects to subscribe, return, and eventually participate.

The initial product exists to test these assumptions.

If they are validated, Guild can expand into collaboration, communities, talent discovery, and a broader creator ecosystem.

If they are not, the product must be reconsidered before unnecessary complexity is introduced.

---

# THE GUILD DEVELOPMENT PRINCIPLE

**Build the project home first. Earn the audience second. Build the network third.**

Everything in Guild should reinforce that principle.