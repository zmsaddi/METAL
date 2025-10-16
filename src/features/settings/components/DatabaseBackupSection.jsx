import { useState } from 'react';
import { Box, Card, CardContent, Grid, Button, Typography, Alert } from '@mui/material';

export default function DatabaseBackupSection() {
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const exportDb = async () => {
    try {
      setBusy(true);
      setErr('');
      const base64 = await window.electronAPI?.loadDb?.();
      if (!base64) {
        setErr('لم يتم العثور على قاعدة بيانات مخزنة.');
        return;
      }
      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'application/octet-stream' });
      const a = document.createElement('a');
      const ts = new Date().toISOString().replace(/[:.]/g, '-');
      a.href = URL.createObjectURL(blob);
      a.download = `metalsheets-${ts}.sqlite`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setMsg('تم تصدير قاعدة البيانات.');
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {
      setErr(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  };

  const importDb = async () => {
    try {
      setBusy(true);
      setErr('');
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.sqlite,.db,application/octet-stream';
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const CHUNK = 0x8000;
        let s = '';
        for (let i = 0; i < bytes.length; i += CHUNK) {
          const slice = bytes.subarray(i, i + CHUNK);
          s += String.fromCharCode.apply(null, slice);
        }
        const base64 = btoa(s);
        const res = await window.electronAPI?.saveDb?.(base64);
        if (res?.success) {
          setMsg('تم استيراد قاعدة البيانات. سيتم إعادة التحميل.');
          setTimeout(() => window.location.reload(), 800);
        } else {
          setErr(res?.error || 'فشل الاستيراد');
        }
      };
      input.click();
    } catch (e) {
      setErr(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  };

  const revealDb = async () => {
    try {
      setBusy(true);
      const ok = await window.electronAPI?.revealDb?.();
      if (!ok) {
        const p = await window.electronAPI?.dbPath?.();
        if (p && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(p);
          setMsg('تم نسخ مسار قاعدة البيانات إلى الحافظة.');
          setTimeout(() => setMsg(''), 2500);
        }
      }
    } catch (e) {
      setErr(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>نسخ احتياطي واستعادة</Typography>
        </Box>
        {msg && (<Alert severity="success" sx={{ mb: 2 }}>{msg}</Alert>)}
        {err && (<Alert severity="error" sx={{ mb: 2 }}>{err}</Alert>)}
        <Grid container spacing={2}>
          <Grid item>
            <Button variant="contained" onClick={exportDb} disabled={busy}>تصدير قاعدة البيانات</Button>
          </Grid>
          <Grid item>
            <Button variant="outlined" onClick={importDb} disabled={busy}>استيراد قاعدة البيانات</Button>
          </Grid>
          <Grid item>
            <Button variant="text" onClick={revealDb} disabled={busy}>عرض موقع الملف</Button>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
}
