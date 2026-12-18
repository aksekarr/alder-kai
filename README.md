# Alder Kai

**A private banking design concept by [Avi Ravisekara](https://www.linkedin.com/in/avi-ravisekara-99123784/) · Product Owner, Wealth Management**

[Explore the client application](https://aksekarr.github.io/alder-kai/) · [Relationship Manager View](https://aksekarr.github.io/alder-kai/?banker) · [Two-minute guided demo](https://aksekarr.github.io/alder-kai/?banker&intro)

## What is the future of design, and what role does it actually play?

In wealth management, those questions carry extra weight.

In private banking, perceived value tends to sit with the relationship manager. The real decisions about portfolios, lending, succession, trusts and protection are made by teams of specialists, but the client rarely sees that work. What they see is their banker. It's one of the reasons clients often follow their relationship manager when they move to another firm.

But what about the application they interact with every day?

Most of what separates one firm from another, the quality of the investment thinking, how a loan is structured, how well a trust is set up, happens where the client can't see it. So clients judge what they can see.

If that's true, the digital journey is a product in its own right. Every interaction contributes in some small way to how a client judges whether this is the right firm to manage their wealth.

For the next generation, who inherit the wealth but not the relationship with the banker, the application may be the first real impression of the firm at all.

**That makes design far more important.**

Alder Kai is an exploration of that idea.

## The psychology of personalisation

Revolut lets you change the theme of your account. It looks like a trivial feature, but the psychology behind it reveals something deeper.

Humans are projection machines. Give someone room to make a choice and they'll pick whatever best reflects their personality and identity. It's why you wear the clothes you do, have the lock screen you do, choose the bedsheets you do, pick one hotel over another, and so on.

And in making that choice, something happens. The application stops feeling like *an* application they use and starts feeling like *their* application.

In a business where clients can't easily judge the quality of what they're buying, that feeling of ownership is worth exploring.

For a private banking client, personalisation might look quite different. The instinct, however, remains the same.

What do I see when I open the application? What do I have immediate access to? How am I spoken to? What is brought to my attention and what is left quiet?

Alder Kai explores personalisation from two perspectives.

### Visual personalisation

Clients can choose between three interactive particle sculptures, the Jellyfish, the Atom and the Lily. Each has its own colour palette, movement and character, which carries through into the wider application.

There is no financial significance attached to any of them. They serve no analytical purpose. A client might simply prefer the way one looks or moves.

That is precisely the point.

### Functional personalisation

Two clients with identical levels of wealth may have entirely different relationships with their bank.

One might regularly review their investment performance, monitor their borrowing capacity and move money between portfolios. Another might primarily use the application to manage payments, access documents and communicate with their banker.

The Quick Select menu allows clients to configure six shortcuts around their own priorities, bringing the parts of the application that matter most to them within immediate reach.

Personalisation should extend to how an application works for someone, as well as how it looks and feels.

## Designing for private banking

Private banking presents an interesting design challenge. The financial circumstances of a client can be incredibly complex, yet their reason for opening an application on any given day can be incredibly simple.

A client might have multiple investment portfolios, lending facilities, international accounts, family interests and commitments to private market funds.

They might also just want to check their balance.

Alder Kai explores how those two realities can coexist within a single digital experience.

### Restraint

The home screen is deliberately quiet. A consolidated view of wealth, a timely piece of information, direct access to the people looking after the client and a visual identity of their choosing.

Complexity is available when the client wants to explore it.

### Motion and interaction

I was particularly interested in how motion could be used within a financial application, both as a form of visual expression and as a means of communicating information.

Across the prototype, motion is used to explore several different interactions.

- **Investment performance** — separating changes in wealth attributable to cash flows, markets, currency movements and fees.
- **Portfolio allocation** — exploring the relative size and composition of investment holdings.
- **Lending** — visualising the relationship between borrowing, available credit and pledged assets.
- **Cash flow** — illustrating how changes in the timing of financial commitments affect future liquidity.
- **Transfers** — following the movement of money between a current account and an investment portfolio.

Some of these interactions exist to make information easier to interpret. Others explore whether there is room for a little more imagination in the design of financial products.

### The relationship manager

The relationship manager remains central to the experience.

A client exploring their borrowing capacity should be able to start a conversation with their banker about that specific subject, without having to navigate elsewhere and explain what they were looking at.

The same principle applies across investments, documents, financial commitments and servicing requests.

The application should feel like an extension of the relationship the client already has with the firm.

### Artificial intelligence

Alder Kai also explores where an AI assistant might sit within that relationship.

Seni, the application's virtual assistant, is designed to help clients navigate their financial information, understand concepts and identify relevant next steps.

An equally important design consideration is knowing when to involve a human.

Both Seni and the relationship manager are accessible throughout the experience, allowing the client to choose how they engage with their bank.

Seni's responses are scripted for the purposes of this prototype.

## Explore Alder Kai

The prototype consists of two connected experiences.

### [The client application](https://aksekarr.github.io/alder-kai/)

Designed around four primary destinations.

| Destination | Functionality |
|---|---|
| **Home** | Consolidated wealth, personalisation, notifications and direct access to the banking team. |
| **Banking** | Accounts, payments, transfers, currencies, cards and borrowing. |
| **Wealth** | Investment portfolios, performance, asset allocation, Lombard lending, financial objectives and family interests. |
| **Private Office** | Conversations, meetings, documents, proposals and ongoing requests. |

### [The relationship manager's desk](https://aksekarr.github.io/alder-kai/?banker)

A desktop experience exploring the other side of the client relationship.

The relationship manager can review their client book, identify outstanding commitments, prepare for meetings, manage servicing requests and progress lending enquiries.

Designing both experiences allowed me to consider how an interaction initiated on one side of the relationship might be experienced on the other.

### [Follow a client request — Two-minute guided demo](https://aksekarr.github.io/alder-kai/?banker&intro)

The guided experience follows a fictional private banking client, Alexander Ashford, and his relationship manager, Eleanor Shaw.

Alexander needs £350,000 to complete a property purchase. His existing borrowing facility has £250,000 available.

What initially appears to be a relatively straightforward request becomes more complicated when the timing of a potential capital call, a maturing government bond and the property completion date are considered together.

The demonstration allows you to move between Alexander's application and Eleanor's desk as the enquiry progresses, from the initial request through to the presentation and acceptance of a lending offer.

It is an opportunity to explore how information, communication and responsibility move between the client, their relationship manager and the wider bank.

## About the build

Alder Kai is a personal product and design exploration informed by my experience working across digital banking, wealth management and private banking at HSBC.

I approached the project from the perspective of a Product Owner, developing the underlying proposition, defining the customer journeys, making design decisions and working iteratively with AI coding agents to build and refine the prototype.

The project also forms part of my wider exploration of how AI-assisted development can enable Product Owners to move from an initial idea to a working, interactive product with considerably greater independence.

The primary objective of this build was to explore design, interaction, functionality and the overall experience of using a private banking application.

### Scope and limitations

- All clients, financial information and scenarios are fictional.
- Financial calculations and transactions are illustrative.
- AI interactions are scripted.
- Application state is stored locally in the browser.
- There is no backend, authentication service or integration with banking infrastructure.
- No real financial transactions take place.

The prototype makes no claim to represent a production-ready banking platform or the systems of any existing financial institution.

## Technical overview

Built using React, TypeScript, Vite and WebGL, with custom particle rendering and interactive financial visualisations.

[View the product and design guide](Alder-Kai-Design.md)

### Running locally

Requires Node.js 22.13 or newer.

```bash
npm ci
npm run dev
```

| Command | Purpose |
|---|---|
| `npm test` | Run automated tests. |
| `npm run build` | Type-check and generate the production and standalone builds. |
| `npm run preview` | Preview the production build locally. |
| `npm run pages` | Generate the GitHub Pages deployment. |

## Credits

**Avi Ravisekara**<br>
Product Owner · Wealth Management<br>
[LinkedIn](https://www.linkedin.com/in/avi-ravisekara-99123784/) · [GitHub](https://github.com/aksekarr)

AI-assisted imagery includes the sculpture source studies and Eleanor's portrait. Seni's particle portrait uses data adapted from an earlier personal prototype.

All rights reserved for the original project materials. The bundled fonts retain their respective [Albert Sans](src/fonts/Albert-LICENSE) and [Newsreader](src/fonts/Newsreader-LICENSE) licences.
