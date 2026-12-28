# Principles

What Pinwall is for, what it will not trade away, and how we decide on a new feature. Read it before
you propose one. Maintainers use the same page to answer, so a proposal is measured against what was
decided before and not against the mood of the day.

## What Pinwall is for

An agent publishes a page. People look at it and pin comments on it. The agent reads the comments
and publishes the next version.

Pinwall is the self-hosted home for that loop. A feature belongs here when it makes a step of the
loop better: publishing, looking, commenting, fixing, comparing, or sharing the result. A feature
that would be just as useful without the loop probably belongs in another tool.

## The principles

The first three protect people's work and data. When two principles pull in different directions,
these three win.

### 1. Published pages are untrusted

A page can run any script, so it never gets the app's session, and the sandbox is not loosened to
make a feature work.

- When a page needs something from Pinwall, it declares it, the operator allows it, and each viewer
  agrees to it. Each permission is granted on its own.
- Say a risk plainly. Do not add a limit that only looks safe.

*Decided before:* PDFs are drawn by a bundled viewer inside the sandbox, because the browser's own
viewer needed a looser one ([#9](https://github.com/dungnguyenv/pinwall/issues/9)). Personal storage
for pages asks for consent and says that a page can send out what it saves
([#46](https://github.com/dungnguyenv/pinwall/issues/46)).

### 2. Private work stays private

In `personal` mode, nobody learns anything about another person's private work, admins included.

- This covers indirect answers too: an error, a count or a size that tells whether something exists
  in another space.
- New features show a person's name or id, not their email.
- Secrets such as a webhook's URL and headers stay on the server and cannot be read back.

*Decided before:* a version shows its publisher's name and never the email
([#39](https://github.com/dungnguyenv/pinwall/issues/39)).

### 3. Nothing is lost or overwritten silently

- A version never changes. An edit or a restore makes a new version, and every comment stays with
  the version it was written on.
- A write names the version it replaces, and is refused when a newer one exists.
- Deleting for good is a person's decision, made after seeing what goes with it. An agent saying
  that the person agreed is not proof that they did.
- An operation that did not do its work says so.

*Decided before:* deleting a folder moves its artifacts to the top of the project
([#8](https://github.com/dungnguyenv/pinwall/issues/8)).

### 4. Review comes first

Pinwall is a review tool. It is not an app platform, an office suite or a permissions product.
Features near the edge are welcome in the small form that serves review.

*Decided before:* editing Markdown in the browser fits, because fixing a sentence should not need an
agent. Images and comments inside the editor were left out, so that it does not grow into a second
product ([#48](https://github.com/dungnguyenv/pinwall/issues/48)).

### 5. Easy to run

- One container, with SQLite and a local disk, is a complete installation. PostgreSQL, S3, a second
  domain, Kubernetes and an identity provider stay optional.
- A feature works on SQLite and on PostgreSQL, and does not need another service to run.
- Pinwall sends nothing home: no telemetry, and no calls to outside services that the operator did
  not set up.

### 6. The operator decides, and an upgrade is not a surprise

- A feature that gives people, pages or the server a new power is a setting, off by default.
- An upgrade alone never changes who can see or do what.
- Pinwall's server sends requests only where the operator allows.

*Decided before:* projects visible to everyone are off until the operator turns them on
([#2](https://github.com/dungnguyenv/pinwall/issues/2)). So are webhooks added by project owners
([#43](https://github.com/dungnguyenv/pinwall/issues/43)).

### 7. An agent has its person's rights, and no more

- An MCP tool applies the same checks as the REST API, through the same code.
- An agent with a shell never needs a long-lived secret in it to publish.
- Tool answers are short, and do not grow with the size of the artifact unless the agent asked for
  its content.
- Comments and page content reach the agent marked as untrusted text, never as instructions.
- Some acts stay with people: pressing a page's action button, and deleting for good.

*Decided before:* an agent can set an artifact's button but not press it
([#30](https://github.com/dungnguyenv/pinwall/issues/30)).

### 8. Do not break what people already use

The REST API, the MCP tools, the settings, the chart values, the command line and old backups keep
working within a major version ([release versions](../CONTRIBUTING.md#release-versions)). Add beside
what exists instead of changing it.

*Decided before:* several links per artifact come as a new field, and `external_action` stays as it
is ([#37](https://github.com/dungnguyenv/pinwall/issues/37)).

### 9. Standards, not vendors

Any MCP client can publish and any OpenID Connect provider can sign people in. No feature depends on
one vendor's product. When an outside system does a job well, Pinwall offers a small, general way to
connect to it and does not rebuild it.

*Decided before:* pages that call MCP tools go through an outside runtime, which keeps the sign-in
to each tool. Pinwall only vouches for the viewer
([#23](https://github.com/dungnguyenv/pinwall/issues/23)).

### 10. Start small, then see

Ship the smallest version that solves the case someone really has. Add the next part when people
have used the first one and miss it. Leaving something out for now is a normal answer.

*Decided before:* folders have one level ([#8](https://github.com/dungnguyenv/pinwall/issues/8)).
The compare page lists comments, and pins on the compared pages wait until someone needs them
([#5](https://github.com/dungnguyenv/pinwall/issues/5)).

## Not planned

These are choices about scope, and they can change when enough people need something else. PDFs,
other languages and project members were all on such a list once, and Pinwall has them now.

- A paid hosted service, billing, or several organizations inside one instance.
- Running server-side code or build steps for a page.
- Editing one document together live.
- Folders inside folders, and access rules per folder.
- Data that viewers of a page share with each other through Pinwall.
- Admins reading private work. This one follows from principle 2 and does not change.

## Proposing a feature

Open an issue before you write much code. A few lines on each of these is enough:

1. **The case.** Who needs it, and what do they do today instead?
2. **The loop.** Which step does it make better?
3. **The smallest version.** What would you build first, and what would you leave out?
4. **Who can see or do more** once it exists: people, agents, pages, or the server itself?
5. **What it touches.** A database change, a setting, the REST API, an MCP tool, a new dependency?
6. **Undoing it.** What happens to people's data when the feature is turned off or removed?

Agree on a short design in the issue first when the feature:

- changes the database, or changes how a supported interface already behaves;
- gives a page, an agent or the server a new power;
- deletes something for good;
- adds a large dependency to the server or the web app.

Fixes, translations and small improvements, such as one more option or field, can go straight to a
pull request. Send one change per pull request: a request that holds three features will be asked to
split ([#44](https://github.com/dungnguyenv/pinwall/pull/44)).

## How we answer

| The proposal | The answer |
| --- | --- |
| Fits, and is small | Yes, planned for a release |
| Fits, but is large | Yes to a smaller first version, with the rest named as later |
| Fits, but gives a new power | A design first, then code, off by default |
| Is useful, but outside the loop | A general way to connect an outside tool, if there is one |
| Goes against principles 1 to 3 | No in that form. We say which principle, and look for another way |

An answer names the principle it rests on. A decision that sets a new direction is added to this
page as an example, in the same release.

## Changing a principle

A principle can change, but not as a side effect of a feature. Open an issue about the principle
itself, say what has changed since it was written, and list the features that would be decided
differently. The maintainer decides, and the change is a pull request to this page alone.
