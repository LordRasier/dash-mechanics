import bpy

D=bpy.data
s=D.scenes['00 | Dash mechanics']
assert s.render.fps==50 and s.frame_end==160
assert s.render.resolution_x==1440 and s.render.resolution_y==1800
assert len(D.scenes)==17
for i in range(1,16):
    sc=next(sc for sc in D.scenes if sc.name.startswith(f'{i:02} |'))
    assert sc.camera and len(sc.objects)>8
    root=D.objects[f'SM_{i:02}_Motion']
    skin=D.objects[f'SM_{i:02}_Body']
    assert root in sc.objects[:] and skin in s.objects[:]
    assert root.animation_data.nla_tracks and skin.animation_data.nla_tracks
    # All studies link their animated objects to this active scene's dependency graph.
    s.frame_set(1)
    first=root.location.copy()
    s.frame_set(161)
    assert (first-root.location).length<.001
    s.frame_set(50)
    assert (first-root.location).length>3.1,(i,root.location[:])
    print('PASS',sc.name,len(sc.objects))
s.frame_set(39)
assert D.objects['SM_08_Motion'].location.x>D.objects['SM_07_Motion'].location.x>D.objects['SM_09_Motion'].location.x
for cursor in [ob for ob in s.objects if ob.name.startswith('Time cursor')]:
    s.frame_set(1)
    point=cursor.location.copy()
    s.frame_set(160)
    assert (cursor.location-point).length<.01, 'Reset the progress cursor before the loop restarts'
lines=[ob for ob in D.scenes['16 | Wall sliding close-up'].objects if ob.name.startswith('Route segment')]
assert len(lines)==46
for t,count in [(31,0),(43,11),(55,23),(80,0),(123,11),(135,23),(160,0)]:
    s.frame_set(t)
    assert sum(line.scale.x>.1 for line in lines)==count, (t,count)
for j in [32,55]:
    s.frame_set(j)
    xs=[D.objects[f'SM_{k:02}_Motion'].location.x for k in (7,8,9)]
    assert max(xs)-min(xs)<.002
wall=D.objects['SM_04_Body']
root=D.objects['SM_04_Motion']
for k in range(1,162):
    s.frame_set(k)
    for j in range(6):
        ghost=D.objects['Frozen pose • '+str(j+1)]
        if ghost.scale.x>.001:
            assert (D.objects['SM_14_Motion'].location.x-ghost.location.x)*(1 if k<=80 else -1)>=-.001, ('ghost ahead',k,j)
    if k in (43,44,48,51,60):print(k,wall.scale[:],root.location[:])
    if 43<=k<=54:
        assert abs(root.location.y-.88)<.001
        assert abs(wall.location.y+wall.scale.y*.55-.55)<.003
    if k==44:assert wall.scale.y<.85
    if k==48:assert wall.scale.x>1.40
    if k==63:assert abs(wall.scale.x-1)<.001
assert not [i for i in D.images if i.source=='FILE' and not i.packed_file and i.filepath]
print('ANIMATION OK',len(D.objects),len(D.actions),'actions',len(D.materials),'materials')
