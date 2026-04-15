import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? 64 : 240;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div style={{
        flex: 1,
        marginLeft: sidebarWidth,
        transition: 'margin-left 0.25s ease',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}>
        <Topbar sidebarWidth={sidebarWidth} />
        <main style={{
          flex: 1,
          padding: '28px 32px',
          animation: 'fadeIn 0.3s ease',
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
