import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, formatPrice, formatDate, getImageUrl } from '../../utils/api';
import './AdminDashboard.css';

const QUICK_ACTIONS = [
  { label: 'Add product', icon: '📦', path: '/kavy-admin-x7/products/new' },
  { label: 'View orders', icon: '🛍️', path: '/kavy-admin-x7/orders' },
  { label: 'Manage customers', icon: '👥', path: '/kavy-admin-x7/customers' },
  { label: 'Store settings', icon: '⚙️', path: '/kavy-admin-x7/settings' },
];

function StatCard({ label, value, sub, icon, trend, trendUp }) {
  return (
    <div className="sp-stat-card">
      <div className="sp-stat-card__header">
        <span className="sp-stat-card__label">{label}</span>
        <span className="sp-stat-card__icon">{icon}</span>
      </div>
      <div className="sp-stat-card__value">{value}</div>
      <div className="sp-stat-card__footer">
        <span className="sp-stat-card__sub">{sub}</span>
        {trend && (
          <span className={`sp-stat-card__trend ${trendUp ? 'sp-stat-card__trend--up' : 'sp-stat-card__trend--neutral'}`}>
            {trendUp ? '↑' : '—'} {trend}
          </span>
        )}
      </div>
    </div>
  );
}

function MiniChart({ salesGraph }) {
  if (!salesGraph || salesGraph.length === 0) {
    return (
      <div className="sp-chart-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#c9cccf" strokeWidth="1.5">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
        <p>No sales data yet</p>
      </div>
    );
  }

  const maxVal = Math.max(...salesGraph.map(p => p.sales), 1);
  const pts = salesGraph.map((pt, i) => {
    const x = (i / (salesGraph.length - 1)) * 460 + 20;
    const y = 110 - ((pt.sales / maxVal) * 80) + 10;
    return `${x},${y}`;
  });
  const areaPoints = `20,120 ${pts.join(' ')} ${(salesGraph.length - 1) / (salesGraph.length - 1) * 460 + 20},120`;

  return (
    <svg viewBox="0 0 500 130" className="sp-chart__svg" preserveAspectRatio="none">
      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#008060" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#008060" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon fill="url(#chartGrad)" points={areaPoints} />
      <polyline
        fill="none"
        stroke="#008060"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts.join(' ')}
      />
      {salesGraph.map((_, i) => {
        const x = (i / (salesGraph.length - 1)) * 460 + 20;
        const y = 110 - ((salesGraph[i].sales / maxVal) * 80) + 10;
        return (
          <circle key={i} cx={x} cy={y} r="3.5" fill="#008060" stroke="#fff" strokeWidth="1.5" />
        );
      })}
    </svg>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/admin/analytics');
        setData(res);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="sp-page">
        <div className="sp-skeleton-grid">
          {[...Array(4)].map((_, i) => <div key={i} className="sp-skeleton-card" />)}
        </div>
        <div className="sp-skeleton-block" />
        <div className="sp-skeleton-block sp-skeleton-block--tall" />
      </div>
    );
  }

  const { stats, recentOrders, topProducts, salesGraph } = data || {};

  return (
    <div className="sp-page">

      {/* ── Page header ───────────────────────── */}
      <div className="sp-page-header">
        <div>
          <h1 className="sp-page-title">Overview</h1>
          <p className="sp-page-subtitle">ByKAVY.bond store performance</p>
        </div>
        <div className="sp-page-header__actions">
          <Link to="/kavy-admin-x7/products/new" className="shopify-btn shopify-btn--primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add product
          </Link>
        </div>
      </div>

      {/* ── Quick actions ─────────────────────── */}
      <div className="sp-quick-actions">
        {QUICK_ACTIONS.map((qa) => (
          <Link key={qa.path} to={qa.path} className="sp-quick-action">
            <span className="sp-quick-action__icon">{qa.icon}</span>
            <span className="sp-quick-action__label">{qa.label}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="sp-quick-action__arrow">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </Link>
        ))}
      </div>

      {/* ── Stats grid ────────────────────────── */}
      <div className="sp-stats-grid">
        <StatCard
          label="Total revenue"
          value={formatPrice(stats?.revenue || 0)}
          sub="All time"
          icon="₹"
          trend="All time"
        />
        <StatCard
          label="Orders"
          value={stats?.orders || 0}
          sub="All time"
          icon="🛍️"
        />
        <StatCard
          label="Products"
          value={stats?.products || 0}
          sub="Active listings"
          icon="📦"
        />
        <StatCard
          label="Customers"
          value={stats?.customers || 0}
          sub="Registered accounts"
          icon="👥"
        />
      </div>

      {/* ── Chart + Top Products ─────────────── */}
      <div className="sp-dashboard-grid">

        {/* Sales chart */}
        <div className="sp-card">
          <div className="sp-card__header">
            <div>
              <h3 className="sp-card__title">Sales over time</h3>
              <p className="sp-card__subtitle">Last 7 days</p>
            </div>
            <span className="sp-badge sp-badge--green">Live</span>
          </div>
          <div className="sp-chart">
            <MiniChart salesGraph={salesGraph} />
            <div className="sp-chart__labels">
              {salesGraph?.map((pt, i) => <span key={i}>{pt.day}</span>)}
            </div>
          </div>
        </div>

        {/* Top products */}
        <div className="sp-card">
          <div className="sp-card__header">
            <div>
              <h3 className="sp-card__title">Top products</h3>
              <p className="sp-card__subtitle">By revenue</p>
            </div>
            <Link to="/kavy-admin-x7/products" className="sp-link">View all</Link>
          </div>
          <div className="sp-top-list">
            {topProducts?.length > 0 ? topProducts.map((p, i) => (
              <div key={p.id} className="sp-top-item">
                <span className="sp-top-item__rank">{i + 1}</span>
                <img src={getImageUrl(p.image)} alt="" className="sp-top-item__img" />
                <div className="sp-top-item__info">
                  <span className="sp-top-item__title">{p.title}</span>
                  <span className="sp-top-item__meta">{formatPrice(p.price)} · {p.sales_count || 0} sold</span>
                </div>
                <span className="sp-top-item__revenue">{formatPrice((p.price || 0) * (p.sales_count || 0))}</span>
              </div>
            )) : (
              <div className="sp-empty-state">
                <p>No product sales yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Recent orders ─────────────────────── */}
      <div className="sp-card">
        <div className="sp-card__header">
          <div>
            <h3 className="sp-card__title">Recent orders</h3>
            <p className="sp-card__subtitle">{recentOrders?.length || 0} latest orders</p>
          </div>
          <Link to="/kavy-admin-x7/orders" className="sp-link">View all orders →</Link>
        </div>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders?.length > 0 ? recentOrders.map((ord) => {
                const orderNum = ord.order_number || ord.id || 'N/A';
                const statusStr = String(ord.status || 'pending');
                const payStatus = String(ord.payment_status || 'pending');
                const customerName = ord.shipping_name || ord.customer?.name || 'Customer';
                const statusClass = statusStr === 'delivered' ? 'sp-badge--green'
                  : statusStr === 'cancelled' ? 'sp-badge--red'
                  : statusStr === 'shipped' || statusStr === 'out_for_delivery' ? 'sp-badge--blue'
                  : 'sp-badge--grey';
                const payClass = payStatus === 'paid' ? 'sp-badge--green' : payStatus === 'failed' ? 'sp-badge--red' : 'sp-badge--grey';

                return (
                  <tr key={ord.id || orderNum}>
                    <td><strong className="sp-order-num">#{orderNum}</strong></td>
                    <td>{customerName}</td>
                    <td className="sp-table__muted">{formatDate(ord.created_at)}</td>
                    <td><strong>{formatPrice(ord.total || 0)}</strong></td>
                    <td><span className={`sp-badge ${payClass}`}>{payStatus}</span></td>
                    <td><span className={`sp-badge ${statusClass}`}>{statusStr.replace(/_/g, ' ')}</span></td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan="6" className="sp-table__empty">
                    <div className="sp-empty-state">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#c9cccf" strokeWidth="1.5">
                        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <path d="M16 10a4 4 0 01-8 0" />
                      </svg>
                      <p>No orders yet</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
