# Licensing and attribution for aidot-express

## Can I use it commercially?

Yes. The **Public edition** of aidot-express is available under the [Apache License, Version 2.0](../LICENSE). You can use, modify, host and redistribute the covered code in a commercial product, subject to the license. You can keep your application private. Running a modified service over a network does not, by itself, require publication of your changes under Apache 2.0.

The [project notice](../NOTICE) identifies Aidot Link Co., Ltd. as the publisher. Contributors and third-party authors retain their respective rights. The Apache license continues to apply to the parts released under it.

## What is separate?

- **Enterprise Full** supplies additional implementations under separate terms. The Public distribution contains placeholders for some features. Entering a key in Public does not install the Full implementation. See [edition differences](../README.md#public-and-enterprise).
- **AI Studio** is included in Public. The Ollama runtime and model weights are obtained separately and have their own terms. You can select a compatible local model. For a PC or server without a GPU, [Gemma 4 E2B is a lightweight CPU option](../README.md#run-gemma-4-without-a-dedicated-gpu).
- **Generated applications** may include framework templates, libraries, fonts or a theme you supply. Check the terms of the material you actually ship. The public license does not grant rights to third-party themes or customer data.
- **Support and services** such as deployment, maintenance and service levels are governed by the agreements for those services.

## How can coding assistants use the documentation?

Developers and coding tools are welcome to search the public documentation and follow the [AI Studio walkthrough](AI_QUICKSTART.md). When sharing an answer, we encourage linking to the [official repository](https://github.com/mike-jung/aidot-express) and identifying the source version. This is a courtesy request. The applicable license governs any covered material you redistribute.

## What do I include when redistributing?

See [Section 4 of the license](../LICENSE) for the exact conditions. When you distribute copies of the work or a derivative in source or binary form:

1. Give recipients a copy of the Apache License 2.0.
2. Put a prominent notice in each file you modified stating that you changed it.
3. In the source form of any distributed derivative, preserve the applicable copyright, patent, trademark and attribution notices from the original source.
4. When distributing a derivative, include a readable copy of the applicable attribution notices from [NOTICE](../NOTICE) in a location allowed by Section 4(d). A distributed NOTICE file is one option.

Check the additional obligations of each bundled component. License metadata in a lockfile helps identify dependencies. The contents of your installer, server archive or exported application determine what you actually distribute.

## Names, logos and independent distributions

Use the name to identify the project accurately. For example, “Acme Console is built with aidot-express” describes a relationship. If you distribute a fork, identify your own publisher and support channel. Avoid suggesting that Aidot Link publishes, certifies or endorses your build.

Apache 2.0 Section 6 grants no general rights to use the licensor's product names or marks. It permits customary identification of the work's origin and reproduction of the NOTICE content. For official branding or endorsement, contact the publisher listed in the [README](../README.md).

## Contributions and patents

Only contribute material you have the right to submit. Identify external sources, applicable terms and modifications. Keep proprietary modules, secrets and customer data out of public contributions.

Under Section 5, a contribution intentionally submitted for inclusion follows the Apache license unless you explicitly state otherwise, subject to any separate contribution agreement. This does not transfer copyright.

Section 3 grants a patent license only for claims that a contributor can license and that are necessarily infringed by the contribution alone or in combination with the work to which it was submitted. If you initiate patent litigation alleging that this work or an incorporated contribution constitutes direct or contributory patent infringement, the patent licenses granted to you under Section 3 for this work terminate when that litigation is filed.

## Third-party components

The following examples identify different licenses in this distribution. The list is not exhaustive.

| Component | License | Where to check |
| --- | --- | --- |
| MariaDB Connector/Node.js | LGPL-2.1-or-later | [Runtime notices](../THIRD_PARTY_NOTICES.txt) and [server lockfile](../package-lock.json) |
| JetBrains Mono | OFL-1.1 | [Font license](../admin-client/public/fonts/JetBrainsMono-OFL.txt) |
| SUIT | OFL-1.1 | [Font license](../admin-client/public/fonts/SUIT-OFL.txt) |
| Pretendard | OFL-1.1 | [Font license](../admin-client/public/fonts/Pretendard-OFL.txt). Listed in the client lockfile. Check whether your build ships the font. |
| Bootstrap Icons | MIT | [Icon license](../admin-client/public/fonts/Bootstrap-Icons-MIT.txt) |
| AiDot KMS SDK | Apache-2.0 | [SDK notice](../src/vendor/aidot-kms-sdk/NOTICE) |
| OTPAuth | MIT | [Vendor notice](../src/vendor/otpauth/NOTICE.md) |

For redistributions containing the MariaDB connector, retain its notices and license. Check the source delivery, modification and replacement requirements for the chosen LGPL version and packaging method. For example, when distributing a compiled or minified library under LGPL 2.1, provide the corresponding machine-readable source as required by Section 4. Check Section 6 for combined works, including permission to modify for the customer's own use and reverse engineer for debugging those modifications. A link to an upstream project alone does not establish compliance.

For bundled fonts, include the applicable copyright and license with each copy. Check the reserved font names before distributing a modified font. Preserve the license notices for icon assets and other bundled code.

The license texts and applicable agreements govern. This guide is a summary.
