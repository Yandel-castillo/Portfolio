# Splunk Lab: Investigating Repeated Login Failures

**Status:** Executed in Splunk Cloud
**Dataset:** Splunk Attack Data, high_number_of_login_failures_from_a_single_source
**Technique:** [MITRE ATT&CK T1110.001 — Password Guessing](https://attack.mitre.org/techniques/T1110/001/)
**Data handling:** Source IPs and account identifiers are deliberately omitted from the report and screenshot views.

## Scenario

Investigate Microsoft 365 audit events after an alert for repeated failed logins. Measure activity by source, check whether successful sign-ins appear in the sample, and report what the evidence supports and what it cannot establish.

This is a controlled investigation of a public training dataset. Failed logins consistent with password guessing are not proof of an attacker’s identity or of account compromise.

## Environment and dataset

- Splunk Cloud Search & Reporting, accessed through the account’s existing session.
- Uploaded the newline-delimited JSON sample from the official [Splunk Attack Data repository](https://github.com/splunk/attack_data/tree/master/datasets/attack_techniques/T1110.001/high_number_of_login_failures_from_a_single_source).
- Splunk sourcetype: yts_o365_lab_source (custom JSON sourcetype).
- Destination index: Default.
- Search time range: **All time**.
- The sample contains 35 events. The raw JSON is not redistributed in this portfolio; use the source repository to obtain it.

## Timestamp handling

The Add Data preview did not parse CreationTime as Splunk _time; it warned that it was defaulting to the uploaded file’s modification time. I did not treat the ingestion-time _time as the event time. Each analysis query derives event_epoch from the source CreationTime string with strptime() and reports times from that field.

The dataset does not specify a timezone. Times below are therefore presented as recorded in CreationTime, without assigning a local timezone. For a production-quality ingestion workflow, configure and validate timestamp extraction before indexing or re-ingest into a dedicated lab index after the parser is corrected.

## Searches executed

### Failed sign-ins by anonymized source

~~~spl
source="high_number_of_login_failures_from_a_single_source.json" sourcetype="yts_o365_lab_source"
| eval event_epoch=strptime(CreationTime,"%Y-%m-%dT%H:%M:%S")
| stats count as failures dc(UserId) as targeted_accounts
        min(event_epoch) as first_epoch max(event_epoch) as last_epoch by ClientIP
| sort - failures
| streamstats count as n
| eval source=if(n=1,"Source A","Source B")
| eval first_seen=strftime(first_epoch,"%Y-%m-%d %H:%M:%S"),
       last_seen=strftime(last_epoch,"%Y-%m-%d %H:%M:%S")
| table source failures targeted_accounts first_seen last_seen
~~~

### Outcome check

~~~spl
source="high_number_of_login_failures_from_a_single_source.json" sourcetype="yts_o365_lab_source"
| stats count by Operation ResultStatus
~~~

### Peak failures in a fixed 10-minute bucket

~~~spl
source="high_number_of_login_failures_from_a_single_source.json" sourcetype="yts_o365_lab_source" Operation=UserLoginFailed
| eval event_epoch=strptime(CreationTime,"%Y-%m-%dT%H:%M:%S")
| bin event_epoch span=10m
| stats count as failures by ClientIP event_epoch
| stats max(failures) as peak_failures_per_10m by ClientIP
| sort - peak_failures_per_10m
| streamstats count as n
| eval source=if(n=1,"Source A","Source B")
| table source peak_failures_per_10m
~~~

The source is anonymized after aggregation so raw IPs and user identifiers do not appear in the displayed results. The 10-minute grouping uses fixed time bins; it is not a rolling-window alert.

## Findings

| Source | Failed events | Distinct accounts targeted | First event time | Last event time | Peak failures in any fixed 10-minute bin |
| --- | ---: | ---: | --- | --- | ---: |
| A | 29 | 5 | 2020-12-16 23:02:57 | 2020-12-16 23:30:29 | 28 |
| B | 6 | 1 | 2020-12-16 00:32:04 | 2020-12-16 03:32:11 | 2 |

The outcome search returned **35 UserLoginFailed events with ResultStatus=Failed**. No successful authentication event appears in this dataset.

## Assessment

Source A generated most of the failures and targeted five accounts in a short period. That pattern is consistent with password guessing and merits correlation with the identity provider’s broader sign-in and MFA telemetry. Source B generated fewer attempts against one account across a longer interval.

The dataset alone does not establish who generated the activity, why it occurred, or whether an account was compromised. “No success observed” applies only to these 35 sample events; it does not show that no success occurred elsewhere or outside this time range.

## Follow-up

- Correlate these event times and affected accounts with complete sign-in, MFA, and identity-provider logs.
- Review any available device, client, user-agent, source reputation, and related alert context.
- Ask whether the activity is expected before recommending account actions.
- Tune production detection thresholds against normal authentication volume; the sample’s burst count is illustrative, not a universal threshold.

## Screenshot evidence

These screenshots show the actual Splunk Cloud searches and sanitized results captured during this run:

![Failed sign-ins grouped by anonymized source](screenshots/01-failures-by-source.png)

*Counts, unique accounts, and event-time span for each anonymized source.*

![Operation and result outcome check](screenshots/02-outcome-check.png)

*All 35 events are failed UserLoginFailed operations; no success events appear in this sample.*

![Peak failed sign-ins in a fixed 10-minute bucket](screenshots/03-burst-analysis.png)

*The largest fixed 10-minute buckets contain 28 failures for Source A and 2 for Source B.*

Raw IP addresses and account identifiers are omitted from the displayed tables. Review the query text before publishing because it references the ClientIP field for aggregation. Keep tenant IDs and tokens out of any public evidence.

## Skills demonstrated

- Ingested newline-delimited JSON into Splunk Cloud and selected a custom sourcetype.
- Used SPL to aggregate authentication outcomes, distinct targeted accounts, event-time spans, and burst counts.
- Used search-time timestamp parsing when the ingestion preview did not recognize the source timestamp.
- Redacted identifiers and distinguished observed evidence from conclusions and uncertainty.

## References

- [Splunk Attack Data sample](https://github.com/splunk/attack_data/tree/master/datasets/attack_techniques/T1110.001/high_number_of_login_failures_from_a_single_source)
- [MITRE ATT&CK T1110.001: Password Guessing](https://attack.mitre.org/techniques/T1110/001/)
- [Splunk: How time zones are processed](https://help.splunk.com/en/splunk-enterprise/search/search-manual/10.2/specify-time-ranges/how-time-zones-are-processed-by-the-splunk-platform)
