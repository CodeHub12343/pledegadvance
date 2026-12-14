'use client';

import Link from 'next/link';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import styled from 'styled-components';
import {
  PortalLede,
  PortalShell,
  PortalTitle,
  SectionLabel,
  SectionLabelTitle,
} from '@/components/portal/PortalShell';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { ArrowLink, Button, ButtonLink } from '@/components/ui/Button';
import { Card, ListRow } from '@/components/ui/Card';
import { Overlay } from '@/components/ui/Drawer';
import {
  Dropzone,
  DropzoneTitle,
  Field,
  Hint,
  Input,
  Select,
  Textarea,
} from '@/components/ui/Form';
import { fileSize } from '@/lib/filesize';
import { Aside, Fill, Row, Stack } from '@/components/ui/Layout';
import { ProgressMeter } from '@/components/ui/Progress';
import { EmptyState, Notice } from '@/components/ui/States';
import { DataTable, Table, TableFoot, Td, Th } from '@/components/ui/Table';
import { Pill, PillRow } from '@/components/ui/Tabs';
import {
  Body,
  Caption,
  Eyebrow,
  FieldLabel,
  Figure,
  Mono,
  PanelHeading,
  Serif,
} from '@/components/ui/Typography';
import { creatorNavigation } from '@/data/creator-nav';
import { withActive } from '@/lib/nav';
import { orDesign } from '@/lib/mode';

type DocStatus = 'Released' | 'In review' | 'Draft' | 'Missing' | 'Rejected';

/** One uploaded version, as the table lists it. */
export type CreatorDocument = {
  id?: string;
  name: string;
  kind: string;
  version: string;
  size: string;
  updated: string;
  status: DocStatus;
  ref: string;
};

const documents: {
  name: string;
  kind: string;
  version: string;
  size: string;
  updated: string;
  status: DocStatus;
  ref: string;
}[] = [
  {
    name: 'Shark Ready Investor Blueprint',
    kind: 'Blueprint',
    version: 'v2',
    size: '4.8 MB',
    updated: '24 Nov',
    status: 'Released',
    ref: 'DOC-4412',
  },
  {
    name: 'Marketing plan',
    kind: 'Plan',
    version: 'v3',
    size: '2.4 MB',
    updated: '26 Nov',
    status: 'Released',
    ref: 'DOC-4418',
  },
  {
    name: 'Financial summary',
    kind: 'Financial',
    version: 'v1',
    size: '812 KB',
    updated: '05 Dec',
    status: 'In review',
    ref: 'DOC-4457',
  },
  {
    name: 'Agency invoice · tranche 1',
    kind: 'Financial',
    version: 'v1',
    size: '204 KB',
    updated: '02 Dec',
    status: 'Released',
    ref: 'DOC-4441',
  },
  {
    name: 'Revised final-week spend breakdown',
    kind: 'Financial',
    version: '—',
    size: '—',
    updated: 'Requested 07 Dec',
    status: 'Missing',
    ref: 'DOC-4460',
  },
  {
    name: 'Reward fulfilment plan',
    kind: 'Plan',
    version: 'v1',
    size: '1.1 MB',
    updated: '09 Dec',
    status: 'Draft',
    ref: 'DOC-4471',
  },
];

const statusTone: Record<DocStatus, BadgeTone> = {
  Released: 'success',
  'In review': 'warning',
  Draft: 'neutral',
  Missing: 'danger',
  Rejected: 'danger',
};

const filters = ['All', 'Blueprint', 'Plan', 'Financial'] as const;

/** What a version is called when the creator does not name it. */
const KIND_NAME: Record<string, string> = {
  Blueprint: 'Shark Ready Investor Blueprint',
  Plan: 'Marketing plan',
  Financial: 'Financial summary',
  Supporting: 'Supporting material',
};

const VersionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space[3]};
  align-items: center;
  padding-block: ${({ theme }) => theme.space[3]};
  border-top: 1px solid ${({ theme }) => theme.color.lineSoft};
`;

export function DocumentsView({ docs }: { docs?: CreatorDocument[] } = {}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<CreatorDocument[]>(orDesign(docs, documents));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => list.filter((d) => filter === 'All' || d.kind === filter), [filter, list]);

  const released = list.filter((d) => d.status === 'Released').length;
  const complete = list.length ? Math.round((released / list.length) * 100) : 0;
  /*
   * The headline asserted "One document is missing, one is in review" whatever
   * was on file — including for an account with nothing on file at all.
   */
  const inReview = list.filter((d) => d.status === 'In review').length;
  const rejected = list.filter((d) => d.status === 'Rejected').length;

  async function onUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!chosen) {
      setError('Choose a file to upload.');
      return;
    }

    const form = new FormData(e.currentTarget);
    const body = new FormData();
    body.set('file', chosen);
    body.set('kind', String(form.get('kind') ?? 'Supporting'));
    body.set('name', String(form.get('name') ?? '').trim() || KIND_NAME[String(form.get('kind'))] || chosen.name);
    body.set('note', String(form.get('note') ?? ''));

    setPending(true);
    setError(null);
    // No Content-Type header: the browser sets the multipart boundary.
    const res = await fetch('/api/creator/documents', { method: 'POST', body });
    const result = await res.json();
    setPending(false);

    if (!result.ok) {
      setError(result.error?.fields?.file ?? result.error?.message ?? 'The upload failed.');
      return;
    }

    setList([{ ...result.data, updated: 'Just now' }, ...list]);
    setChosen(null);
    setOpen(false);
  }

  return (
    <PortalShell
      accountName="Creator"
      accountRole="Campaign creator"
      crumbs={['Creator portal', 'Investment documents']}
      nav={withActive(creatorNavigation, 'Investment documents')}
      widget={
        <>
          <Caption $onDark>DOCUMENT SET</Caption>
          <div style={{ marginTop: 8 }}>
            <Figure $size="xl" $tone="onDark" $display>
              {released}/{documents.length}
            </Figure>
          </div>
          <Caption $onDark>released to investors</Caption>
          <div style={{ marginTop: 12 }}>
            <ProgressMeter value={complete} color="#E8C77A" onDark />
          </div>
        </>
      }
    >
      <Row $justify="between" $align="end" $gap="lg">
        <Fill $grow={999} $basis="420px">
          <Eyebrow $tone="royal">Document center</Eyebrow>
          <PortalTitle>
            {list.length === 0 ? (
              <>
                Nothing is on <Serif $tone="royal">file</Serif> yet.
              </>
            ) : rejected ? (
              <>
                {rejected === 1 ? 'One document needs' : `${rejected} documents need`} a{' '}
                <Serif $tone="royal">new version</Serif>.
              </>
            ) : inReview ? (
              <>
                {inReview === 1 ? 'One document is' : `${inReview} documents are`} in{' '}
                <Serif $tone="royal">review</Serif>.
              </>
            ) : (
              <>
                {released === 1 ? 'One document' : `${released} documents`} released to{' '}
                <Serif $tone="royal">investors</Serif>.
              </>
            )}
          </PortalTitle>
          <PortalLede>
            {list.length === 0
              ? 'Upload the marketing plan, financial summary and any supporting evidence. Documents are versioned, and nothing reaches investors until an administrator approves it.'
              : 'Documents are versioned. A new upload replaces the investor-facing copy only after an administrator approves it.'}
          </PortalLede>
        </Fill>
        <Button type="button" $variant="primary" onClick={() => setOpen(true)}>
          Upload a document
        </Button>
      </Row>

      <div style={{ marginTop: 24 }}>
        <Notice
          tone="danger"
          title="Revised final-week spend breakdown is outstanding"
          action={
            <Button type="button" $variant="danger" $size="sm" onClick={() => setOpen(true)}>
              Upload now
            </Button>
          }
        >
          Requested on 07 Dec. Tranche 3 is held until it is received and approved.
        </Notice>
      </div>

      <Row $gap="lg" $align="start" style={{ marginTop: 8 }}>
        <Fill $grow={999} $basis="540px">
          <SectionLabel>
            <SectionLabelTitle>All documents</SectionLabelTitle>
            <PillRow>
              {filters.map((f) => (
                <Pill
                  key={f}
                  type="button"
                  $active={filter === f}
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </Pill>
              ))}
            </PillRow>
          </SectionLabel>

          <Card $pad="md">
            {rows.length === 0 ? (
              <EmptyState
                title="No documents of that kind"
                body="Switch the filter, or upload the first document in this category."
                action={
                  <Button type="button" $variant="primary" $size="sm" onClick={() => setOpen(true)}>
                    Upload a document
                  </Button>
                }
              />
            ) : (
              <>
                <DataTable labels={['Document', 'Kind', 'Version', 'Updated', 'Reference', 'Status']} min="740px">
                  <Table>
                    <thead>
                      <tr>
                        <Th>Document</Th>
                        <Th>Kind</Th>
                        <Th>Version</Th>
                        <Th>Updated</Th>
                        <Th>Reference</Th>
                        <Th $align="right">Status</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((d) => (
                        <tr key={d.ref}>
                          <Td $strong>
                            {d.name}
                            <br />
                            <Caption>{d.size}</Caption>
                          </Td>
                          <Td $tone="muted">{d.kind}</Td>
                          <Td $numeric $tone="muted">
                            {d.version}
                          </Td>
                          <Td $tone="muted">{d.updated}</Td>
                          <Td $mono $tone="muted">
                            <Mono>{d.ref}</Mono>
                          </Td>
                          <Td $align="right">
                            <Badge $tone={statusTone[d.status]}>{d.status}</Badge>
                          </Td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </DataTable>
                <TableFoot>
                  <span>Access is logged. Investors see released versions only.</span>
                  <ArrowLink as="button" type="button">
                    Download all released
                  </ArrowLink>
                </TableFoot>
              </>
            )}
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Version history · Marketing plan</SectionLabelTitle>
            <Mono>DOC-4418</Mono>
          </SectionLabel>
          <Card $pad="md">
            <VersionRow>
              <Figure $size="sm" style={{ flex: '0 0 44px' }}>
                v3
              </Figure>
              <span style={{ flex: '999 1 200px', minWidth: 0, fontSize: 14 }}>
                Closing-week phase added
                <br />
                <Caption>26 Nov · released by review team</Caption>
              </span>
              <Badge $tone="success">Current</Badge>
            </VersionRow>
            <VersionRow>
              <Figure $size="sm" $tone="muted" style={{ flex: '0 0 44px' }}>
                v2
              </Figure>
              <span style={{ flex: '999 1 200px', minWidth: 0, fontSize: 14 }}>
                Budget revised after review
                <br />
                <Caption>24 Nov · superseded</Caption>
              </span>
              <Button type="button" $variant="ghost" $size="sm">
                Restore
              </Button>
            </VersionRow>
            <VersionRow>
              <Figure $size="sm" $tone="muted" style={{ flex: '0 0 44px' }}>
                v1
              </Figure>
              <span style={{ flex: '999 1 200px', minWidth: 0, fontSize: 14 }}>
                Initial upload
                <br />
                <Caption>21 Nov · superseded</Caption>
              </span>
              <Button type="button" $variant="ghost" $size="sm">
                Restore
              </Button>
            </VersionRow>
          </Card>
        </Fill>

        <Aside $basis="320px">
          <SectionLabel>
            <SectionLabelTitle>Who can see what</SectionLabelTitle>
          </SectionLabel>
          <Card $pad="md">
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>You</span>
              <Caption>Everything, all versions</Caption>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Administrators</span>
              <Caption>Everything, all versions</Caption>
            </ListRow>
            <ListRow>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Verified investors</span>
              <Caption>Released versions only</Caption>
            </ListRow>
            <ListRow $last>
              <span style={{ flex: '999 1 auto', fontSize: 14 }}>Public</span>
              <Caption>Nothing</Caption>
            </ListRow>
            <Hint>
              Release is a deliberate act. Uploading a document does not publish it to investors.
            </Hint>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Required set</SectionLabelTitle>
            <Caption>{complete}% complete</Caption>
          </SectionLabel>
          <Card $pad="md">
            <ProgressMeter
              value={complete}
              caption={`${released} of ${documents.length} released`}
              rightCaption="1 missing"
            />
            <div style={{ marginTop: 16 }}>
              <ListRow>Marketing plan</ListRow>
              <ListRow>Financial summary</ListRow>
              <ListRow>Reward fulfilment plan</ListRow>
              <ListRow $last>Revised spend breakdown</ListRow>
            </div>
          </Card>

          <SectionLabel>
            <SectionLabelTitle>Need the pack built?</SectionLabelTitle>
          </SectionLabel>
          <Card $tone="midnight" $pad="md">
            <PanelHeading style={{ color: '#FFFFFF' }}>Shark Ready blueprint</PanelHeading>
            <Body $onDark $size="sm" style={{ marginTop: 10 }}>
              $500, prepared by Rabbit Capital. Upload it here when it arrives and release it to
              investors from this screen.
            </Body>
            <ButtonLink
              as={Link}
              href="/creator/shark-ready"
              $variant="gold"
              $block
              style={{ marginTop: 16 }}
            >
              See the service
            </ButtonLink>
          </Card>
        </Aside>
      </Row>

      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        title="Upload a document"
        footer={
          <Stack $gap="sm">
            <Button type="submit" form="doc-upload" $variant="primary" $block disabled={pending}>
              {pending ? 'Uploading…' : 'Upload and submit for review'}
            </Button>
            <Button type="button" $variant="ghost" $block onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </Stack>
        }
      >
        <Body $size="sm">
          A new upload creates a new version. The investor-facing copy changes only after an
          administrator approves it.
        </Body>
        <form id="doc-upload" onSubmit={onUpload}>
          <div style={{ marginTop: 20 }}>
            <Field>
              <FieldLabel htmlFor="doc-kind">Document type</FieldLabel>
              <Select id="doc-kind" name="kind" defaultValue="Financial">
                <option value="Blueprint">Shark Ready blueprint</option>
                <option value="Plan">Marketing plan</option>
                <option value="Financial">Financial summary or breakdown</option>
                <option value="Supporting">Supporting material</option>
              </Select>
            </Field>
          </div>
          <div style={{ marginTop: 18 }}>
            <Field>
              <FieldLabel htmlFor="doc-name">Document name</FieldLabel>
              <Input
                id="doc-name"
                name="name"
                placeholder="Leave blank to use the standard name for this type"
              />
            </Field>
          </div>
          <div style={{ marginTop: 18 }}>
            <Dropzone
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  setChosen(file);
                  setError(null);
                }
              }}
            >
              <DropzoneTitle>{chosen ? chosen.name : 'Drop a file, or choose one'}</DropzoneTitle>
              <Caption>
                {chosen ? fileSize(chosen.size) : 'PDF, DOCX or XLSX · up to 25 MB'}
              </Caption>
              <input
                ref={fileInput}
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                hidden
                onChange={(e) => {
                  setChosen(e.target.files?.[0] ?? null);
                  setError(null);
                }}
              />
              <Button
                type="button"
                $variant="secondary"
                $size="sm"
                style={{ marginTop: 14 }}
                onClick={() => fileInput.current?.click()}
              >
                {chosen ? 'Choose a different file' : 'Choose file'}
              </Button>
            </Dropzone>
            {error ? <Hint role="alert">{error}</Hint> : null}
          </div>
          <div style={{ marginTop: 18 }}>
            <Field>
              <FieldLabel htmlFor="doc-note">Note for the review team</FieldLabel>
              <Textarea id="doc-note" name="note" placeholder="What changed, and why." />
            </Field>
          </div>
        </form>
      </Overlay>
    </PortalShell>
  );
}
