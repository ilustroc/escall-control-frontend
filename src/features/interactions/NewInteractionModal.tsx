import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import { interactionsService } from '../../services/interactionsService';
import type {
  OfficialTypificationGroup,
  OfficialTypificationItem,
} from '../../services/interactionsService';
import { clientsService } from '../clients/services/clientsService';
import type { Client, ClientSearchItem } from '../clients/types/client.types';
import type { Session } from '../auth/demoAuth';

export interface NewInteractionModalProps {
  session: Session;
  preselectedClient?: Client | null;
  onClose: () => void;
  onCreated: () => void;
}

const COLOR_BADGE: Record<'green' | 'orange' | 'red', string> = {
  green: 'status-pill--success',
  orange: 'status-pill--warning',
  red: 'status-pill--error',
};

export function NewInteractionModal({
  session,
  preselectedClient,
  onClose,
  onCreated,
}: NewInteractionModalProps) {
  const [groups, setGroups] = useState<OfficialTypificationGroup[]>([]);
  const [portfolios, setPortfolios] = useState<Array<{ id: string; code: string; name: string }>>([]);

  // Buscador de cliente (cuando se abre desde Gestiones sin cliente preseleccionado)
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<ClientSearchItem[]>([]);
  const [searching, setSearching] = useState(false);

  const [selectedClient, setSelectedClient] = useState<Client | null>(preselectedClient ?? null);
  const [portfolioId, setPortfolioId] = useState<string>('');
  const [clientAccountId, setClientAccountId] = useState<string>('');
  const [phone, setPhone] = useState<string>(preselectedClient?.phones?.[0]?.number ?? '');
  const [channel, setChannel] = useState<'call' | 'whatsapp' | 'sms' | 'email' | 'presencial' | 'otro'>('call');
  const [managedAt, setManagedAt] = useState<string>(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [typificationCode, setTypificationCode] = useState<string>('');
  const [observation, setObservation] = useState<string>('');
  const [nextCallAt, setNextCallAt] = useState<string>('');
  const [hasCommitment, setHasCommitment] = useState<boolean>(false);
  const [commitmentDate, setCommitmentDate] = useState<string>('');
  const [commitmentAmount, setCommitmentAmount] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([
      interactionsService.fetchOfficialTypifications().then(setGroups).catch(() => []),
      interactionsService.fetchPortfolios().then(setPortfolios).catch(() => []),
    ]);
  }, []);

  useEffect(() => {
    if (preselectedClient) {
      setSelectedClient(preselectedClient);
      setPhone(preselectedClient.phones?.[0]?.number ?? '');
      const firstOp = preselectedClient.operations?.[0];
      if (firstOp?.portfolio) {
        const matchedPortfolio = portfolios.find(
          (p) => p.name.toUpperCase() === firstOp.portfolio?.toUpperCase()
        );
        if (matchedPortfolio) setPortfolioId(matchedPortfolio.id);
      }
    }
  }, [preselectedClient, portfolios]);

  const allTypifications = useMemo<OfficialTypificationItem[]>(
    () => groups.flatMap((g) => g.results),
    [groups]
  );

  const selectedTypification = useMemo(
    () => allTypifications.find((t) => t.code === typificationCode) ?? null,
    [allTypifications, typificationCode]
  );

  useEffect(() => {
    if (selectedTypification?.generatesPromise) {
      setHasCommitment(true);
    }
  }, [selectedTypification]);

  const handleClientSearch = async () => {
    const q = searchText.trim();
    if (!q) return;
    setSearching(true);
    setError(null);
    try {
      const list = await clientsService.searchClients(q, {
        role: session.role,
        advisorId: session.advisorId,
      });
      setSearchResults(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo buscar el cliente.');
    } finally {
      setSearching(false);
    }
  };

  const handlePickClient = async (item: ClientSearchItem) => {
    setError(null);
    try {
      const detail = await clientsService.getClientById(item.id, {
        role: session.role,
        advisorId: session.advisorId,
      });
      if (detail.status === 'found') {
        setSelectedClient(detail.client);
        setPhone(detail.client.phones?.[0]?.number ?? '');
        setSearchResults([]);
        const pName = detail.client.portfolio ?? detail.client.operations?.[0]?.portfolio;
        if (pName) {
          const mp = portfolios.find((p) => p.name.toUpperCase() === pName.toUpperCase());
          if (mp) setPortfolioId(mp.id);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo cargar el detalle del cliente.');
    }
  };

  const eligibleOperations = useMemo(() => {
    if (!selectedClient) return [];
    const selectedPortfolioName = portfolios.find((p) => p.id === portfolioId)?.name?.toUpperCase();
    if (!selectedPortfolioName) return selectedClient.operations;
    return selectedClient.operations.filter(
      (op) => !op.portfolio || op.portfolio.toUpperCase() === selectedPortfolioName
    );
  }, [selectedClient, portfolios, portfolioId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) {
      setError('Seleccione un cliente antes de registrar la gestión.');
      return;
    }
    if (!portfolioId) {
      setError('Seleccione la cartera comercial.');
      return;
    }
    if (!typificationCode) {
      setError('Seleccione una tipificación oficial.');
      return;
    }
    if (observation.trim().length < 3) {
      setError('Ingrese una observación operativa de al menos 3 caracteres.');
      return;
    }
    if (hasCommitment && (!commitmentDate || !commitmentAmount || Number(commitmentAmount) <= 0)) {
      setError('Para registrar un compromiso de pago debe indicar fecha y monto válidos.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await interactionsService.createInteraction({
        client_id: Number(selectedClient.id),
        portfolio_id: Number(portfolioId),
        client_account_id: clientAccountId ? Number(clientAccountId) : null,
        phone: phone.trim() || null,
        channel,
        managed_at: managedAt || null,
        typification_code: typificationCode,
        observation: observation.trim(),
        next_call_at: nextCallAt || null,
        has_commitment: hasCommitment,
        commitment_date: hasCommitment ? commitmentDate : null,
        commitment_amount: hasCommitment ? Number(commitmentAmount) : null,
        idempotency_key: `ui-${selectedClient.id}-${Date.now()}`,
      });
      onCreated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la gestión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal-panel modal-panel--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-int-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-header">
          <div>
            <h2 id="new-int-title">Nueva gestión</h2>
            <p className="cell-subtext">
              Registro operativo con tipificación oficial y auditoría de usuario ({session.name})
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Cerrar formulario de gestión"
            onClick={onClose}
          >
            <Icon name="close" width={18} height={18} />
          </button>
        </header>

        {error && (
          <div className="inline-feedback inline-feedback--error" role="alert" style={{ marginBottom: 12 }}>
            <Icon name="alertTriangle" width={16} height={16} />
            <span>{error}</span>
          </div>
        )}

        <form className="modal-form-stack" onSubmit={(e) => void handleSubmit(e)}>
          {!preselectedClient && (
            <div className="form-field">
              <label htmlFor="ni-search">Buscar cliente (DNI o nombre)</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="ni-search"
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Ej. 40112233 o Apellido"
                />
                <button
                  type="button"
                  className="btn-secondary-outline"
                  disabled={searching}
                  onClick={() => void handleClientSearch()}
                >
                  {searching ? 'Buscando…' : 'Buscar'}
                </button>
              </div>
              {searchResults.length > 0 && (
                <div className="detail-box-full" style={{ maxHeight: 150, overflowY: 'auto' }}>
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="btn-ghost-sm"
                      style={{ display: 'block', width: '100%', textAlign: 'left', marginBottom: 4 }}
                      onClick={() => void handlePickClient(item)}
                    >
                      <strong>{item.documentNumber}</strong> — {item.fullName} ({item.portfolio ?? 'Histórico'})
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {selectedClient && (
            <div className="detail-box-full" style={{ marginTop: 0 }}>
              <span className="detail-label">Titular seleccionado</span>
              <p>
                <strong>{selectedClient.documentNumber}</strong> · {selectedClient.fullName}
              </p>
            </div>
          )}

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="ni-portfolio">Cartera comercial</label>
              <select
                id="ni-portfolio"
                value={portfolioId}
                onChange={(e) => {
                  setPortfolioId(e.target.value);
                  setClientAccountId('');
                }}
                required
              >
                <option value="">Seleccione cartera…</option>
                {portfolios.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="ni-account">Operación (opcional)</label>
              <select
                id="ni-account"
                value={clientAccountId}
                onChange={(e) => setClientAccountId(e.target.value)}
              >
                <option value="">Sin operación específica</option>
                {eligibleOperations.map((op) => (
                  <option key={op.id} value={op.id}>
                    {op.operationCode} {op.product ? `· ${op.product}` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="ni-phone">Teléfono contactado</label>
              <input
                id="ni-phone"
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ej. 999111222"
              />
            </div>

            <div className="form-field">
              <label htmlFor="ni-channel">Canal</label>
              <select
                id="ni-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value as typeof channel)}
              >
                <option value="call">Llamada telefónica</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="sms">SMS</option>
                <option value="email">Correo electrónico</option>
                <option value="presencial">Presencial</option>
                <option value="otro">Otro</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="ni-managed-at">Fecha y hora</label>
              <input
                id="ni-managed-at"
                type="datetime-local"
                value={managedAt}
                onChange={(e) => setManagedAt(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="ni-tip">Tipificación oficial (17 códigos)</label>
              <select
                id="ni-tip"
                value={typificationCode}
                onChange={(e) => setTypificationCode(e.target.value)}
                required
              >
                <option value="">Seleccione tipificación…</option>
                {groups.map((grp) => (
                  <optgroup key={grp.code} label={grp.name}>
                    {grp.results.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.code} — {r.description} (Peso {r.weight})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>

          {selectedTypification && (
            <div className="detail-box-full" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span className={`status-pill ${COLOR_BADGE[selectedTypification.color]}`}>
                {selectedTypification.contactType}
              </span>
              <span className="cell-subtext">
                Código: <strong>{selectedTypification.code}</strong> · Peso oficial:{' '}
                <strong>{selectedTypification.weight}</strong>
              </span>
            </div>
          )}

          <div className="form-field">
            <label htmlFor="ni-obs">Observación operativa</label>
            <textarea
              id="ni-obs"
              rows={3}
              value={observation}
              onChange={(e) => setObservation(e.target.value)}
              placeholder="Detalle concreto de la gestión realizada..."
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="ni-next-call">Próxima llamada (opcional)</label>
              <input
                id="ni-next-call"
                type="datetime-local"
                value={nextCallAt}
                onChange={(e) => setNextCallAt(e.target.value)}
              />
            </div>

            <div className="form-field" style={{ justifyContent: 'center' }}>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={hasCommitment}
                  onChange={(e) => setHasCommitment(e.target.checked)}
                />
                <span>Registrar compromiso de pago confirmado</span>
              </label>
            </div>
          </div>

          {hasCommitment && (
            <div className="form-grid-2">
              <div className="form-field">
                <label htmlFor="ni-cdate">Fecha comprometida</label>
                <input
                  id="ni-cdate"
                  type="date"
                  value={commitmentDate}
                  onChange={(e) => setCommitmentDate(e.target.value)}
                  required={hasCommitment}
                />
              </div>
              <div className="form-field">
                <label htmlFor="ni-camount">Monto comprometido (S/)</label>
                <input
                  id="ni-camount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={commitmentAmount}
                  onChange={(e) => setCommitmentAmount(e.target.value)}
                  placeholder="0.00"
                  required={hasCommitment}
                />
              </div>
            </div>
          )}

          <footer className="modal-footer">
            <button type="button" className="btn-secondary-outline" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Guardando…' : 'Registrar gestión'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
