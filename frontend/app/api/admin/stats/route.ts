import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: Request) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Verify authentication from header
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.split(' ')[1];

    if (!token) {
        return NextResponse.json({ status: 'error', message: 'No token' }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) throw new Error('Unauthenticated');

    // Check Role
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') throw new Error('Forbidden');

    // Fetch Stats
    const { data: orders } = await supabase.from('orders').select('total');
    const totalRevenue = orders?.reduce((acc: number, curr: any) => acc + Number(curr.total), 0) || 0;
    
    const { count: customers } = await supabase.from('profiles').select('*', { count: 'exact', head: true });

    return NextResponse.json({
      status: 'success',
      stats: [
        { name: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, trend: 'up', change: '+12%' },
        { name: 'Active Orders', value: orders?.length || 0, trend: 'up', change: '+5%' },
        { name: 'Total Customers', value: customers || 0, trend: 'up', change: '+18%' },
        { name: 'Conversion Rate', value: '4.2%', trend: 'down', change: '-2%' },
      ]
    });
  } catch (error: any) {
    return NextResponse.json({ status: 'error', message: error.message }, { status: 401 });
  }
}
