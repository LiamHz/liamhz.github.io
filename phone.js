// Drawn tiles. Everything here is generated in canvas.
const rnd = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 1013904223 | 0) >>> 0) / 4294967296;

// Sixteen strips of colour by sixty-four steps down, eight samples across each strip, with its own falloff.
const GLASS = Object.assign(new Image(), { src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAABACAYAAADS1n9/AAA5cElEQVR4nG29W5MkSZKd9x01c/eIzKzq+8zuYoFdggK+8YEUiuBH8NfzhULhRQgCWKzszHRX1yUzItzN9PDBLKJqQGZLdmZlXDIjTC9Hjx5V1x/++O+ICAAUgRgfmQnwuK0uC9i0+89rffxcwHE0IkTfOyA87sb5fAagd9NbsszHlVowgQQgUCGiEAQJpBMIgkZrgSisy/hbDKSh5kIjQaI0o1Wgdb6CDuosZbwuJ5RVcguWGvRcXZeNfhygwpJIQitBqXBKHMD5ZFKdjaoohXNZRFZWVkfpEK8qQot7OVXXJVOnKt4t4Xe1qt5eS2tv5ep9O+p1W+pWfrDLL7X43dn8QI8P7aLPjfXa6lLLsf5Q9+WPqyvHWtklwh2yfzIchnelsXYHtmhcEZf/kHr9M8dbE7ej5fWLc/94Odr/dpR+OYLf282v2fnc7c/XGy0q3VDN1w99YwQPAygFJOZJEcsy3t75bzyOiahQgigrQuS83bmCgiiVEBTGIYYhSUIBVEpZqbESVBrQvAOmSNSyEiwspWKQgZY3K8XGgmLTWhfFMv8OujN3XG7eYtFSN23xFEtdyQwF6T27Xbu3E9Ryjud4ijVWLQQFE+2amVe/X7u2per9eirbUnReiugyzjy8u+bv50XH+hKcXhav0VvUcK6ltxV61PZjdn/XXH5KxfuglJN7PgVvS/paQuu7sr1s4V96iacinVZioWdi7cg3pAWV8wnKmlJFiX2BfkH8C3D7MfR6Ql9Sfs0lP31y//gpeHPj057Vb06+HOSHhn9b7F+7/LonNe4HCfRMynB7FHoYQEaMA+0dShkRwsN05IIowxIcgBBBiRge7A1HYFVUBDmMICxQo2gFVhZtVK2ICiTSDjJrfVLohFgVVDxjVPErzmTTe5XyElucFAEZAg5n301c/MP2XTnVlziV97Go0h0id199S9e3/Pund2Wpz/ES78vCqiCg727Ha09e819vr6f326l8dzqVpQZLEXRnp/dLv3DeL/9YzMtZfjqFixwJPiL6Vc6O+r8n+Tun/ojrOwyRcY3wB5mPUfXTmfrjE/7XJFtY1RlFzpbKz6ztTdKz0PsTKk4kIu38bOsTvf8voP0ZLmeVN8TF4Y/vKX+5LfEb3P7Xw+kD+3ooPnf543nzPx30X1+ba5SCp7f31nAEEUGUGRNKIRHWMIz7R84Yv7BAikAjNo84QkQZns2ZbtEBxXxKAlGJqER5Dy7IC85hNCIpKoQWzvWXUFmAgjLoliAdPEuC78ovRXFW1SJImtKi4TC1NP/Du79Z1jirsinTZIJz940jlrX5f/jxl7XEFqvO0EeqaG3PfblGrVf/d9t/+uVcS5xqIUqkpI7oXbUftZfNr/8T/fqupEskDeuGdKVzJTqU2/8s2h9x/87OCnTEFfiM9Kmc/LcBL8X8oCSUUmYoU707LlTvgrPMSUbkeJ97lGtaF7f+AftW0LWYHTiQXqvqhyfFr3+73P7PS2bb1X3I/tHybS3+KaXfVrKWCPoM+f4m9Kt6hHYVMo3JcbYe33saQDBul4KYhqIHkgikFdmQiWUs0zFgXCol3kF2usEWEcKI8EbhSaf6S1gCcnp+OrGCs2o96cf1b6vTpE1iDtJBx6XyvK7xj6e/W0TQMn3rhy3oUXnCer9u8e+e352Usim25TzkQ6LVytOyxs/x9ndBdzQauRxQGsRRpFx0OUV++vfkfiZ94HgDvUG8IV0Jr1Hb/1jUn6ys7gaTTprlwzVu5dnfFbuUZBkHAUqIlBXavJRUOtRdlAxsZaBrwfHUL/p77DfwDdiBRnKL0C9BfPhJy/ZZza92b4GMoSTvouQvNVzvPutMhpPHOBwSE+N9t8chxzASZxsGwXDpdJ844OvR3z9KWciWFLfHX58Y1IGKYoN+g/DEICOFiIXgrLW8jySB3Qay7yRi0aK1fFd+3H4obb+4+3AjOEDQDKu+X1/K36zvFyX55mteSjgTuosL8PPpXflJb2fkbmq6lG4Xd5EWbNHW2n791+TRMTdYbqgclHKVIqXjGa7/PT7WkZPjFWt8hm6ETuXk72t30KzsGIM7S4cTCy/1RTVs6B5vSTK+t0So5BpFLcdL6sM4SAgT7ope+APWBdixd3ADjvG9vntybFIcVjjn4USI54h4XyLr3fMNAwZHgCeSR2RPsAkbaRy7s6PIEeqJaQjzSR4pAiKMVAgJK0ckIEb6CCOLJTY50pQ+0N38EEFooeopkuZhaMMwJbto0aYnfVdfypHuSbBT1RDdu4NNP9aX+HmtEWm+sLK7utnuGSzA35zX2PL/eUe6m3qgpaGajtIJO/h8pn/4B/JIzBssF6QdlwtRGpEvqP0j0SrOG8QFuAKvKG4o1vJEKR1oEDMXuo9s6FWOd3dUC3TuxQs2UIBFcDA+82uEIKcPFb0nvWI6ovHVjA7EKdLLVlReSnm8uxGhVPGREdUTzIX0AHa2Ie/5fvw1ISg2bYYgaeRx3fO9/cAFAM5ChAEhQQhCMV1gPEex2OKsrIayOzNHKvJ4XCG06aTkEISbmy2T0VBUbWXV9+s5bhyG8JVKy1DLklVb/FBP8fOph7p5kuhasrtr75k1pZ+XFmr//BN2E2WHZSeXTsYxjuXyDF/+Ld6NeYXyhnXF9Q2XA/lJNb8PZaDsdjYnzckNxU5Eied5JIdR9/RwIYNXxHtBCroeXk6b73ERqo/APu5zTwMJaoKqir2SjPyq8RaDcrzx1BJRnkoxCGwUkh0+SmR9lHcR483PpA+HHDfF8MwSIgyR96MRQR0HFYGz/1Xot40dSAV7YASNXDPMn2EQazxHj0jHG5lJtuaWDVFUovBSztEpNkErdVQQsbPGpnNZ4/u6xhFPdq6+AK2L1hVL2fRjXeK75ctKyXxS6VbtiX2kFc16ic8rtz/9DWSDuOJ6xctBasclieMFLv8tOoTzFcfruF95xeVGZYstl9qNukumF3c7OyOtFEsv07OPaQh9hngEi9E7IWsccJvB9+7DhZGfF4/b854iQDkfswAWA6lPBG5iGsBGKaHiUqJ6VGkjEhtJoV4fOVtC0gCB95wQI65L4wDx8GQUw6PviF+i+2v8jge5U4lYx2NhpJBsI80AUqHorFAJK5yRpjSJ3WJRjUXvlqdIipsju7vWLK4RXuOs9+Wk70sU6ome6YvSe7d7D9ZY9Msa2vjLM/S+Upp9aohM1SR6VH8+kx/+HvcD6UKWC9Qd64ZLR35Gt3+EI8DXkWvjCvF5GIKWOKdKGjUT3XIz7oTJ6k3Su3lo+9cQT2d44qJhAACHcJvh/X7Y9yB86K9SwB0n0AQLicnxnHfyZSZjIZaAkh41coU+wo1CimI/iKA7AMxMIkbFN878Dgj1qPIihNyAb/mCeGCAEsNAFIVaV3oPPLI4EeJeMRatLDoHWZ0D44poyM0RwSlOerc+RWZ164UsjauUVbDFqu/rFj9VSqjQXPIW9t7SrRZvFP1xc6j/yw9kb5J2OB04Mlg7TsTnd/jzP5C9oXuIjx3HlYiD1BPl+EU02dknObGDLjPHh55NZKKWuHlAsDY8wyej9xqHeoyDvUcBpWFh3G7hJvQNDiCHU96jx8MovgGCOoCVJOmjBCPmGXhEADqrk5rDi1sMo7JFHT5fuXuuNOr/CErJGf6B1MOcvn4MKGs6mkZXNCoG39k9gUpQB/tG74WgkSxAkmlqbDxrUxL0O0ZVUksqInhZnuK7+lQyF3ctar7lUhQbxWus+n5Z9NN6q8VSi8gm5SH5cMkT0g/1utD+9Ms4YN1g3cloYjuGd13ew+W/gZYkrxBvOG6jnIsr1klLP5XScRh3Tpju5J2lThTi3czrh6EZNVCbIO6U6H0MkHfMkN2/onlX0MuouvS4zY9cD0KHhqffI0BnIOwUPgQrnU7S0filE2hpovYtE2VaNRUIx8jPNQ121TcYAKDUSuh4UL9SoBzh+uv55wzrdRw8PHgCe9C8IzUESyxQgx4QHHSM3cgONc68lJOG0/SHhWUkKHhenuL7ZSnOkj0WHSo6xZItr64q/LSsel9/P4XVsywtVXsS3jNyQ5z4eKJ9+DvcG+KK6w1ih3XHkai9J/Z/wIcwF6wJ8uIN6w1iibOj5DhcN4ukZPdiZC8Q74c3q9091SPfG9juHh7j53cg141zgryXMki2Juj5tQxMwEK3ER3uVYISfDeQQ7DpoPugzXLMLpOMGahgcVq4j79inHVGUhLCro9G0N2TI+bh3w1jMnoqj9QCOfP8QokKhqTN8DKJIAVLKWwqKqXQihnEMfRWMGKL53i3PMehcLtHL4l0Ix08laf4qargUCuR+yIONvW+5AL647rExl9eRjhaDnttROmra69I8odn8tO/xq2BLrhcQTeoN6J07Bfi+Bt8BHgndQNuI8TrikrEsykG7dMAOmS3bPCWxPRw3Q9/HrQTtBq9G7GZDm4eh9xBOXmTpxGLyRyffZJmnQEO64gA+hY/zErCO3DiSmqnuWDGZ7rC4A3ZlCnlYRyyY1TRIizDMIA7F/A1EsQDg0RZiDJKukEZm0EZlQkG1xn6y+gZRc5OYGHRwplKk9hpJHWAWwVRis7xrO9P35XjWHNnVXOaCNnN2eFdeYlfFkck7IabqtKkW7CCfqkuar9+P4iJskvLDqUvXg9JAR/fw+u/wa1jLhBv0wCuZDSIZy3tvaKLnt2dbtNIdhQHkZR3JtLoGJ5Nh+ijF+J1RgCEDlAXvhtCAqvQSx3O1fvX8H4vBxWw3asj3dH8NIbxM+sYh33P/dMA3MGL4Ik3YOdQkK6YSlJHq5WDE86wj54us/vXbaSk98g6M/qI3fZs9gSOAfJCy2TnOp1JycqkBwlUdBohbMLTUHInicMLJ29qmALudPVZSgQLT6z68fS+HHXVVUve+nikfdhd/LC9xE9Lr9Gdu5W7IpWSo7I49T7eFvqHX8jsw2PrDUqTln2wWq8/oNu/QUcOA9Ar1g7lguKAOGvLWnvilsUdO7HTJ5NJNfFuprRHLT6NIMF3D48cufoB2GZtvwwPV2jwKv2rlyvBaDTI7nWx7x3Wiac8Pb0PIGl/BYAMEgieeUPcOCikhvd3FqxAunDGqW4fYdsDjpAW9r57UMF3IJg5muLDlSf2Vwwm76/Cf5k1/spS1tm/7wNruczkIciFRe+i5OHqoGt3f5hH1VNU/bCco5eii0J7T2d2uiOJ0M/rOV70tkVkdpfetHSFOhSV7LHp0wl//CPOecBlULVabghRbj8Q+9/jZsJXzBvSDZfLJGq28mSVPnN8R+62O5G2vWmG+NmIb8J9lHyYgeLfxWihd3DPcVubnl6F1jLqYifyOEWnRxXAqIi+aiIEGFuTKhQuwtLgUu5G4hkFJHjRhcKVw0FXJSkPA0AXntOtpZuTiUzoIQvpqtGdegC+tFHmSAMZmCCWQMwyblpqREwxx8oadRSiaVoGUtAiCYKqlaf1ffT9cM9X9xh0+DC4quey8kOJsFZfAw6lj2yDbYzCT8tW1vwvz2TPwnIsWpuidLw26Qjx8Ql/+Vvo0wDihmNH9TZy1vEDpf8C3WTug8/Xgft1lnFLPCd3kDdyt+UGmcjryPEwcrzbYPPcPIiYxeilDC/uHeUoBdVmCI8Yt02cZY8DHgBiYqVZaN+/v/sOd05HX7OD5r00n8sJvI83Vl+GAXihU+haSAXEhWfn5dW+pHMRKmCXQiAfJV3RIHKAx9cBSgb4C9WBBsZfQMRA9y4D0m0UrMRRaAEOUTxYwnOsvNvelebdRyr7w1gSId7VLb6XikrkoZUbyRHV3YMs+KnWov7be3ykWHa8HLAdeG2DnPn0gt7+ltFmmySNdlyuuCTq32vpZ0WHzM3JGSudjJo+IuJlGD0tH2DL9xC9Gr2b/tFAI0oMxD/ADHpaUMkR4r8Bcrr3v78ybXc/45tvyAeD+i0j8/XDjGxyf//vt3tmCr6Pz9zywkHQWOhUmlZSBXThKfvrzf1ieZ21XNRQlciqIQhRrZOuHUzgCPllxDgGJhjWlxRNBmFyDycWUGIVeumzU2mCykvZ+G590p6VwxE9Vtl27wfCfl/P+r46ZNSRbgRN4Xtr8MfaC/7wHT4Syo7rjrcDakMp9Ok9cftXA177Ahoo33FBpSPely0j0tAtd4rTuNuWTq4QLyMiqc0wn/oGxE2qNr6WccrZb+saBrCWyWzGgP7OB9OHZ0Wlr2l2hHo/PPxxmP+fo59RWRrerq+PkAZ+cED+oM/seqUp1HKhqapppceCdfMT+fYhfHNkWlok1RpQUsdRBg9QaiV7JyJorYFEneWf9DVLjF8+AYtMQZw4MyqDRqrPUGdClefY9H1ZtdfQLYo7m8lOY3cAPywv8a4elW5S6mdMRqSmAbxwWfDHH6HlpGcPWG8QbTQmLt8Tx7/CB9jXCfT2gfbjIOKpPPke4jVzPO6MfuRm9H6ex51tm3iABC2G5zoKnmT+fBiLc5bOMQ2BCeoc3AVS49RmaP+r030c5WRvv95o/vp+/XGfr/eKuwEUuL7Xm7te1VB01egqtbHQtSh1tK32yxJ59MVYQ51VRgQ/kmEA9l//2pisICrUWgHTu4ZKZ0oECCi9sOVZAH3wnDZJJpQonNj0I1vspfoSlU7KMs1XFwo/l+/KSV82SOzoKeWoI5eO0JKfVvzpF9xz1Ohlh3obWjnA+w9E+yM0hiCDG+YAvaHYUdnieRiA5+G6gxsKG5/9DRfPBILf1NyVEeJroOy452ThcnT2VEaelwdp8wBz4yQHM6vZoJuNGN2P+U61Br73wR/HMG5P4PLN4d/1UvdeSxb4UGjdPkriarWaKps5SlNVxnGJ1V9Kd4/qFmKJYIlkreHm4eJk719/92wKjW9N1TBnSWgZ3f82X2PNysY6DWAx0eVsHMBCYY1NP8WmvaTe1Dy7nPRSXVT4Q32O4t+fUJpUgzqr7NrHX/L7GV7/ZrilBpOnMsgay+j4ntreqSdWDk7cHrKsiEbJoudvQvz8HP124ZOJdwPkMnn8r1w9uAhtdRiAZ463Z5gfBqBvcdM9vP9Vvr7T8/dWuWfTbvIt30aAb3AgGg2+T4w0MOIxFIZqsmhEhj8NfKpS5MV4QXkGLynCOj634t8KZMhrlWrIK+lTCWXirzzA3fvLyPaj7OgD5NHpszcZDBo4XDjFwrnGgwFQLKQOh5Mlis5l1Q/LKY7oPhMcKQgpWVxD/Fy3kH9/GW6lA9UGpQ/ZVQbx+Ym8jBwvXaBeodyA6ziifK/FtZTE3ThtD23Y5rCpE8TlQO5MFE+bh7QFvJThwZ0BBHN8dXrwH3UieTTKOBhyOM8w+Ij3kyP5JgKMblqd4eQe8mfGnwLaff78bhL3VDucSvw600BBLAxUNqSz415/gbiiEkjLkA/ECWkr4zGvLnxQkjI18KLOQnIGULgOscc3CapolDjjz+VkSIs0tD6CWshD7qmV03rX8QeFRb0MZf8SwXNZ9f1WonV8TrvlLC+NSpjvCgV/fD9QfOxQ99EIKG2AptcXdPsboonkCuUKZapu1Ahe4mSVHCWa03Km3VkdmNluJTUjAH8luGAFPdeRVDNQz0nVanr4qPHvcjVPrluOvzKAr2Xct6XcPPD7Y+5ubT8gQCK+MHo3BQ/6TlMGYGgEvxHs8/Zx+LAgFoZw7gMRl1GTRR3qCzaIdfw7jpC+CA4n1XLVmJy4jVBEvaP/R2liHt/LYvEAPHYSd8VPmhqVTZXzNnWBXRJBZ1HBrMC7suhlPWrrzi27nTib8NQTbPVS8e/fD9Vp3FDZ8T0C2MT1HaX9kTwKcCX7dSL9C8FB6FweOd53z5UbWJa3u+Di22bMNIAUXoXOK9OCHkyde06iZuAgTQ9/YHbdQV1g3SNAwGh1fWMGMdnTu84R7r1VGAbwwZ3EVCUVUe1HqM9xwNwG5HtEgLsBFOAj0mU031UYYu4FxYJUp3DjLcyuZCGoRTSCFihjgkD9VyBw4hWEKHjQAp5iNA+LrTaLzLutKhBHNx7CGBbMhvhxKVrj01psr6PjO9SFZbEkYvmywqcfBzoro1PnaFAaSZLHe9b2M/TCaH0cQ3bNhdBOjVUvI8Tr8AR5I5cbwxPo3TygB0P3NQWoCq0LUY1dRm5PD6L9YQDL7H746+E/8nlg6gR5dyO4fw9JcHnEAT/Uk3dU0Ah+pQxW12KZUWAZHBNGfKJwnc9WpwGMr0EZEcTXR8IRBUcZkyQqIEm8FWglyVrkRTJBD9MT6iINa4+vttlHdweFKQEjqI+uVuZ4ucWdVY3vN0VQOXqjp31kUQv7jPTTGiH/eipDiNYHH6p0bClJlC8b/fPPs998g5hMXRwQifI9tb9DLUiPvrcZaL+oERF6mZKqYzJ0fRI2gM+g98vgMJoGin+UeYJSUa1QPIDgPcL5TsQPA5i9WR4c7DQAj2SHpofqcZvnT4JPg4KlKKdnD+eRoDn4kAv7vH3BlKmYWAEcfKFwmRHo8fhvUsCF0m6j16iYP4vxylymH19CcpUoIUpRk6jR6Q7qgkZP36LftXrM9yfMVsvQ/mtEyAY0jebzUjo/VpWQOEJuFnvioydPKvp5c8G/PslpXNoQDkaKdaKiyxm9/mEkaW6DyWOH2FFJQi+sfY2Rm4eWO706ORFKaiHeD55Uh0Z//C6VMvAk9LJMTcNsxvSRKuhAVFBFmr1Pja7oiIiGBxmWjygwTGvyHRTavH2Mz8QM3ExzCD54zBZW56NNt2i0mDvB7x5AUHQGkR9Um1UgB28UrgxV1uRkH4AwEFfi2PFuMspAb2XIdVFBeSRciMnoFrrDCC2DD1CthuKvIpLRqRs1Zg1xXscYV6rQsrP3AW4LUKv4oZSIkFLFu+1bpg+lz0H8sLaCf38ZQwXlQLTROqttpMrjTNz+QLZCcB1cPkOTp9oo8ayTdWfyZohXdgZ0XzQ83AFHzI5cTmIQdBI6b6h0yDpAXk6gl55v08JQVJs7WLO+CfFaZ7aeov5pGJ4G8OYKGocb04NjZv1G4QOmOWYEmAbgTp2P/zwkxDDvU8gB+AxB4ULhNiNA+8YAjmkAN8p1x1dQlCEiL4GcKArqtx7eW7g0bGtwWoEPoWhyDfXJ7iUhP5Q/KrCE2ZYhHul4iEgEtQRBcKrih63UQGTAkelbZt6wn2rG+7ov5Kf3Y+okDtBBREf1GPRWe6Icv6C2kNxAg8ixrqgflNj0DMU8FLNuSG1yayeI92Xg6MNwTATfcpR5a6BlgjyG4lmeRpDjIKU73d2/4WPvIb9OOJt/ZST3FJBUPrFhdwp9ArkxX1mmT/9u2OkEnXuzfqFQp4F9mQYgBsgOTJEnAR/cqOwzpZQHhrh/Lx/U64EvGl3rPg2gGxWj43arud+ayw5ZcUk/FOj1wLWUyXpoqn/LrMoFEWYr44VHHWCrFB6Tv+fS+WFrVV3qSvckbyZ2yefqWMtlId++m884R5fURlMnQPmOmj/jXOke3TpzkLoR/UYpS0wUr+PB4sHhcX5PQbxMvUITbtO7W85+fEGxzob+HGaZRM4I8xXYGOZ9B3o8QjwUdrZHBAju2ms/DOB3n+h0gjYPNyeYE0nhk4PbVHTWR47vVI0c/+bGPp9tAO4xhDMmLsRO5ZhGl7PcvEeBAA7qpcElUBg34RJoMapGx/5W8nhVZivknO21RmnvQ66LTM4unp0UzQEPD887qeEStADNzlVOjziF9ByfFxxKY0fNc1cei71FRsS+4ev3RCZwxd5RNHwcjPLpHUv/icyFyKnHZyd9I3Rjoep9DNR8F10eidtAEpyFXtZRq/eCeh+qpdYniFlGRYx5DMxoMnkGq2Kd/n9CfJ9ArvLqDdMpuk8njBAfgk7lo8/Twxt1RoFlQkNc+OLgqlFhTL0WVTlkZhZXiwPN32FkZhQY4LZR3aY+K0aTf8YnEciN9dqJ65wIWTTkq8t02dbfSvar3HpQw0TFihjc1oFrVRlOQZBKwlDnG7QEnJVKmR1c1IYtuoPgqYSKPy0QihiPrERfnS70gNtKuX43dDZsY14tGm4HChO8sOZ7Mgs9k2QnOTAHwU6NEu/rYOqmAYwxqYniTwXO28C82YbsyolaH1RvLKCNv9JS3UO4AFUaZ5ghWrPE07zfCPHnwYO6PfJ8xVSDqXz0iRsdjUb8PPwB2OTCK3BzzAOehaPnGD5id+f4pogcbKAp/moAncyRZLFH7tQsLt1Zr41yGbyBD5FR8AJRO+r5trgf1b2JJFGFcmdvE9caQ9SYDrpm23cOgWyIpzow8mo4ylAN9UzXkL5bCXhbCUkO45IKFWVaZKC2UvbvSecM78MA1HekpOiFk7ehG7fprkM15o7UWDP0bmgNh9wqh+K2GWfgLdC6oZJjTsHDANznnKFWzImvQ3f30D8igVm4smGSoE0k/9XLR4g/0+iEOpURBZZZ0kHlkxeuGkG5kFSPFLBMA7i6cWMcW5mqnjI5AREcvnFMgwx/7RIko7pp1EsnO/QSUAKX0X8MjHpnvXTyzUOlUQOHyQNUDblfl+y9kodsN2jQCiyDPaeWMqRlvQ05mDWUwNFhVfCyRTDSqhtBS7unVCN4vyqI22kICSKHMoSuMXsUlNxY2vf0NHAjtYNGqJc6NV54mql19NjrdKRxCiuK5zqyRWfq42OKKoWWCmWFkgPIzaE51QnoWGlaEZ0x1j9KtDEzMQzgE2fsTqhNADfD9EwBH31iV0fujzp9HDKIwhcqV48QHowVFoOs0QRxyT7p3uAr5x+MMu8+DsgM65rxpzAo7Eb5S6McgiXwOmSkrCJKELupl8SXyURU4yKyQlaBb1e7H2EdtmeTKiMtz90spQ50T+awHXLM6WuUge+3ocLrCc3FPe3m8Qd+t1GI29MAtHUAA9zHIgCC6hNrfkdPYd9GeNeB4wZ0Fj3xHCO6tdQcmtBcIBCcpmy6Cnqg3r+yeR5ETsYysolzNBLvk5MWaOXCNADaN543PNxa+egR4sNt5GbMQmeZ47kfvXKdGGGAOFNlFkw4eLNGnT6D8qi2h/pWFA6bNkP8vVsQjI6rELsz+0g7GoszLN11BA4O4j8fxE14KXAKeCroCbQG5TBxMXqbuGD++l5N1sDurz197daejjIHBmL0OYyotXooXHMofDL71P+NKuDdllH6CElHytlFQy62flgplOOMHbjNVq47qY4VVJ/Z8mnm+I2xQaORHhrbNc681FEkNH07OzdC0SZ4WqYB6KuytnsUs2Xh0DIOVJOI0R2pB6mVz0wQ5zLr7Lt4XuCFDz5z3EO8+yRq+iRagk9euAzW6MHE3dm6ILjSuY3sSlhjjpmvOqrdORZZkdO/h3NpCv1uzluSDlySrENVORLUaFLW/9jINxFLwrngZ8Oz0bkSzSyvid7G4L6qUAlKTVzA8CWT1+5szbGM5taAh8MUaw0TZUThmgFNdEHIlNp5d+pRu9UjvKecfWIAS9+fS7C2E+kY70HkRIhjtnjRibMr3WUSOQtWJ2dxvbLxojG12tEjHvZ7HS/6qZJVRMYgb/rg6ZUD5F00dgoFSdH4GjahQmrhd59IJYVjgi/PUD5SxAdvjxB/J2oqyTo9/AuViwPUKR7vS/jOygU3+pjasmYJ901r12LP7ja0ZCqTrA2PCOCEG/o1cYZZKz6PPE8tuA5yevlPHT6LrMZP8/PZ6GlMJdbXbl9ASBRTiskqxrBmfuqZr92ZHbpdi8Z7nSMs1RpJ1PFrsxWieOyCIllr8vR0xJJWI1wJ95a4pYuk52cVNlcyy5iUyFFDhgdfuJaNpxhK8MOec21B5gIyJ698F4MWvhtAs4a6dGS961KlJQjHGMJ0EGkiRcbCZ5YJ4vKvcnghSC/8xpkkCVYW9fG6JpKHld9Z2T2qhJECoD7yffDmylWjqhiHamKWcQVx2ByPHv+MnMzeoeHSe+t0pIwiq2joqWPG4oP4j504hE8dXgK2AqdizoOS2f4piY8Duvk8dEw8G5486KW3bP0aiSkUooRRRTUSaB97trehVcwGWZKIMNsgw6oDFMlSRy9AfYTiJYOlQjmNN3VUIqLX0RAoQtu5ia2Okqxb4z4WPUcpsanyrtxIaQ5HDoQzBhnFCfvH+gZZ6F0cDjWLMYIV1BJfyiLKkJkX5/wcZZK18jsn0kmZfPugXE0lgI0PnGnf3j5E8ywYsfDFK9c5bVFmhKjkZOOCK8GNe8N3yLvkBxPHLXM0z+R5+ANq3qWAF/tTIzPspSrrbNSUMvo/NOr/1cgb5Jb4JfAp0EslXkafcf2XRB+HUC+3YQQ6g84Avcc1v7Rdh+xN0atUpOIyZrzy02GuCdnhgCyNiEoeY4S5HhJyp1AgOtKY7i1T3HgsQwJBjpEvZUJJVaxYD3g+D4zTNA5uQMEhG3oSfF8+DwCBOBykxTFp81Oofb98tnpVD6lZ0S0dWeiqxFI/RT2nTNEwgHr3dAew8BunQVPfQZzvREwgtlHG6Q7i+gPhLwOl8sbKzTmjyMAHw8M9OXfP7vG9n39H6gOIXpuzKS1ZIQ0PlxQauOXm8k8H0YLcCjoVWAs+VXsL28n2Hzq8mb4YPwnOgZ87vEtKNetvEB8Ha+nFeM0BBjeDjst+a7+2I3fMOUI1IRyxlSAxlwZHEq3PWYWEgDzGuEK9GDLNqq+zP2PmXzTBpShLgDKkHJ0EeUiM+gbLd7GTLsxWD2kP0aDEWZ2f6+9Dap1iz0J3YafQXTnV/uV5uSZaYkxiuaZRy4hURevygeXcZziu+moA44AXPviJg/wGxOXM4SLY+MJpUKkeBhDcvdwEheukWnMawAjzIwIEYs+dxpByDcnLQPJmcCVvqbcDpeRSlKVCrZKKQgwP/78PlpvIU7GfAm0Fnjt6Gl2M5Z868WpaMT4Jr0E+J34ZVOb6UcRnZt1jvIDHckWs/uH1aH++Nu1pnUtEDVRDnJC6yKPh3nDv5DyWHpN4ClFvGl2pdBmlVE4Zcgyp2GtRRqQUU8WWY1w8I+KyKU8/luswAGlEAeCY80vnuPU/LB/IglqX9iw0h26udC/eyu3XWjwEET0X8IKzZqhYXVT/xkqzR7PlwbLlFESs/M75rw64PAwACisXndi5N2f7o2NXZqVwTAMw9y7eqKgbA9Bd++HGeONCQ3QRsxtKiouXPx9wQFuLvVW8VbEsqIaDzuk/NHSBviV+CtgSPyc8j5Hb7U+mviVHAItwNf087hsL1DfQRY4cf4IrZAUtxsq/XFv+9tpjb+6nmlqqcqlia1IWeuu4H2MYpzOK4Nn2jhD10LBmK4gcyh+FOZS4iN9NLp5NiDuTITgqfFjdv/9DvdBdxnYmj8O/peiZPBe9frd9hq7Su+PoJTJVdpdorn1drn+iuDH0CgvWgrUWU2em/cA2D+Ordw++XRSvfObMATAZpOHhOUdaFm6sUwLohwHE9HYRIyjh8fqZTJzG1w689nJ0sNSj4AihmqIIheHg/J936sXetyDPhXyq5tSlU3HI1H9q1Fc4liTPBTaTE81HgfPv0N6SKqHJ5bdtYIJYoF6UvrmTrhGjH1oKaDcSv711Pr8mR3PeVuVSpaVKa1GjDMV365CjOrrPe4LpUajNY5p3zK3l6Adoat1D/Jb0LaWlhgKc4/6+govM3/28XJWO0lpESuxdXCS6Os+r/7wtNxOsluuGiovWnqpJbaXmn1mORqcQLKTuJdjCUBp99onDPLj2u4dXRGHj4hNN4tuOXXBX39QxLeW7UKvSmW1vhrjz2suELEPsGjCaMhp9o0tunw/1Jrda6GuBKHJZ5BIWnaf/2GhfzLoG/Tnp504+2TxVopj6p6R+MUdJ+jZyeJ5NP0NUs3029TKIjqiGCI6L6KtRtXX15dhz76mTimt0hcIRJQj4+JZ8uSQtyZLua1FG4G0RFPI4xnqE3h8TYBHGNi2Smn3k83sHkBgNi7E7M/lgeVVhIxyZc/Qt2JLMLn57WfdCi6Vbi1G0JK4lyNLzvPLPqnsiVuElxis61WCxetO6/MZ6bWQPUnWOt1ZSCyqFtX7xmZajQxdjmcw0AlHZ2L099DkPEshJ02Dn9z52EkiQ8/a5AnOg9L244yF/00T/waMzt/vpTzfnDY5a6KdQ1mpvh3KrAy7+Uyc/mVZNezLtnOQZ8nkwc8tvsHxJDom+QC5J30Q/iyhme5V9FR0UdfRlSxl1v2q7tr1/yCOv3fGizJXQEkF1VyR8uiVfdtNNlg5HGbLGdbUQsR/0GQGsr6RzmrlxPRNF0GarN5hKMkbT7aPlEmJNETn78MDaw0cX/1xrKzjW2jmBSoq6hsKRx7KUP7HsHXny41qENqxFcmM9PnF+bWQdXaxexuH2qKgWtnjl5JaA2liNiUdrFlFZ2bXQGSTM3QAG/BXdheutDAMoc3kVwwNCo0l4uZZsxiqmlNQwAKuGFeDjqP+y229oLSX6Kci1h7euPHUU6foviT92pQrtnOon0U7QnwULLB9F+zK3S1TjAm1N2taJipdLtH6FptGZGSPWHmxy6R/3o/351rg156VFnkpoDXkp8oL01h1v6UjjOhTNadz3gcOidTIHR+E5/ufu0VYCap/DoD0nCFLQ+wgFrZtPu4iCS4xBg4Gdg0qwd/gnRVaqx7BBspRgCalSuam0X1n3pGRQqHQto0enCtnZbq+cP7XRvCjDABxBLwWWEeLPx2gu9Ai6RKq4jwiglWvbhoBLo3wbnx6tVxfe3mJsLa1DDBFhSpgaQw19/RLtMI2Cag1FOGodCK4Ebm/l16PzhSiR1VvIS69eHd4sqnv5LeFjK7bpm5Sr1DfUzyEWZ/2iOF7FgZQxJv5bhb4airqu/vK2S4FOpTgUDkdGHBIlf70d7ddrZ9+tt+I8RcZalGtVW1BccbmN15I90RTboeakT/3j6IDaibU8+hHcDaDrq9xxNFLGV3f4+JaOAmWZo8QhKkG1uHX5T6590aJKZaOxsrPKKizs1PaR7ZJ0j4w8JBjDANyTtVw4/95HA6MEvcZYTj87X6e+8/K542L3IloRvRT6lHOucTlW0pJiHn5MSZXGsuvrZ92nuCjjkgaUKoYYWNw+6bonB4WoixTFpVZKrZRSyPZZv7fOFyuUC2sES1QWF1bCi7te03zplW6VJcJrhJceuTVRs8XVdbk59lQ4kEPqReQuXPrbZW8f9iOUlHMmi9UrylqilFL8l73nr3un7bQ1zBZiLWpLomr5ltYOtuk2pRoFYwMOUybXEuYOJ2vcPjQ6QW1pVMblMQxzp++odHuHz7ex2XMgX5syBhPqKtU9/Hs79xqhUaYdbKpalUgLjaV94XQZg1ZNZYC8WEgV3M1Wdt791nBAK0GvIovIdRAnp9vh939pEKbVUF/EsQS9LnjpXsrlrT5llxWDBY9iRRlePg54qMFVUKlj9C0qwwAEx2c+H43DheiVWopKX6itUpdK9i987o3PlnAdBqDC4sqq0JKdi+FCZQjSq48Mikq59sLClcMlDpbouXjg6+jhoAmX/Pip5YdLpyc6RbJavRblKmmNkr8e6d9b0ju5pLRWckWtIIrpbzvcOpmdZvOQDsfseB4dHaPD5qqRJv1NBMjUY0nzoOrHAydW4Dq3Wo3u2ZhuXYDV8rKIL69LL6UCXRFii9BSgVLIWNuF59fRXzxU6FHIqMMAmlm188OfG5Y5qmjL9PK1kKfK9nQcL38+QFaWUF+ktkbk0unbQl1uH2PrjVCRogwhVKm4VKuCbx/J3ofWdRjASAd9QSWgfeH3drBblKwsvVBLZSmV1RXnG19647MNriwOqgorC2uI2js3i33WmN1FlWFMRxQW3mgO9ftQXq9ItUYU0rj4L0fy2560ZhYpF+QaeJNyU+aHPfncTHYcslbJqz2u05HkWyMvd6XThG8xanwBvRv3uxyuPKobcohQqj0ukjDm30Y10D1qZAv6/WISu+fyiCGgugfq1w9uilTGYBDXtagsIZ0q2p6Oq969DXnGrkorGlerUcABKzf/+KdxeYejiGORehXHUslTZ31uX7afD4PDoXCJmjWKS0bfTGz77/zYGlWBoiqiELHgukAPsX/i1hpSGVetiUBlQX0haoH+hQ9tZ0dEFrYowxBcWSmoX3nNgy9p7Ep1UKOwUFlbsPShlB8LWgpdg+sMKi0LXa/0QYDbbKJXHFWOojHH+pfm/HA4WndWkQUPpdOhWBb4sluXhDxsC69Tq1cxSyp36Mc48LuSGDFHyPl6aR/EQwc2m64Rpj6uCfBYATfKgxj0PxwNmNNU3AmSylES3/Drr0cnEheLktQNqabqu0LRpmP7/m08wy0aR0BTpUXBRZx827/7vdtCPUYro1eVVpK2VZbn/UP829ZHuFOlqJbQinrJm6XT8ZFLb4MWUKVOA1CukgMfX/jchoi+lEqN+bUslKzQv/Cx37jMx28OalYqI89HXnnLg9c0SaG6UBwzBRSWbBx9SP+bxj6NgZALNYOMV7rDaXfHWhiFHu5VFEvtt3T7mFYmiuJcIE5JrF01ktul29c0HttV1bu5xZj/XuesZRee5Znm/+esE/cdBg8pe47m690s6iCA9NBJjl3Rpseol70PhezX0DIjzQH7tXP73T0j5UhUTVmtDGvZuytwrD/cxizmLrEHHKo0VVwrZx+fz5feEZGKxUE4tHT1aGu67Mdv7K0jQoqxAE1akJdISdE+87kfFMSqSlVQohJeR0XbvvDbMZBx7WXsRyiVrSzUrNBf+dB3LkCosKWomgZApfQbFx9cMklVKoXIoFI4elCzc2TO8L+M+RNVpMlI6Y0k01KzVjsG1lIuiy25fU7665DcKxIWiAPYmonDeTP9NtrNmXOfEUk2mx5kF05x377Wmcs9cl7m59G9GEfe+6j6iLH4a1wvIGd4mNFgrP0dMmnfZueL8XPH+EWNIGnsH5XtrruvKLbBNPfbYbmR373fO9B1KOIm1GV6gLt9dv+ttJ6IUtwrcvWYa156I0PH77y1MbsSqhQK0koMQENtn/nYG2ENcKagqFC9Ul3Q8cavx0FH1Ai2UlhcOHlhdUF55UPuvAGhYAOKxuEvFGo/uObOla8RIDwq4aagemCvZtGmcRKFhypEF5xHs7Vn1qLZJXFfRKtVXExeodljrHlhDscFpTbnFfrhuwOTc3Q/PaTvmnuEkw4R4+u4w6R87x2OCeum3GuIyoPqNk48MM55BZC4f1/oe5lWNYYc25yVv29L2T9mjlHeBgXqadhdvzQrD/OHpXUgi4haFIEqGa1Ez7a5/6aWZiwlK5BFERWVVVZytM98aUNfVFSG5EELxYVUoPbKb/0Yk+wUqsSikcMXF0q78Jd20IBSCicHqwsnV7YZ4n/3zpsHBbIKigtVla0XajYu3rnpq3Q4cgzmNgWVcXmFcS2QhthRFlQGYQo7mbd5FbM6mgwB5AptCWkOvHtuqWSHXALtnV6788YYfJ2b1R7zqx66q3KIPGYRP3e/e045OcoY6M54FPnDfAYJNIqGOSolwPcdgUyFSxZamxpyzdxRYt53yMiuH0cE7HQIkZsVEeiaJg+XXwetREmySlGrEifbor6flJ/Yu5HndSQdRI6A7khaf+VTb4AIFarKyPUE/RDZX9n7GBVbXKgKFo0cfaJQ88qveXAgCsHmYCHYXDk5qFz5zMGrx/syCMtx8KsKC50rjas99qgyvDs86RCNK4R0B91tLk+pX/dL9GZzOcxxzHmvUWJ7JY+lSG+Ga0Jvd50aNImazmjy0efuokSheWW1idMy0dFRn9S27od8Vygl0SB7TJ0uc8fjeIK8TyjdhQ53WRN9LoMWZB9X+XosknJQxFiJnsn+6TCYg05dgmM3pYJuzeRB/dMlUaDSxzX9ao51O+cId/V85UbOWeYYXVcXIivu5pZvfBgLH0ZoZxjBModqb/0KfaDMxQN+LQQLZRgAO39htPSLgzXHfVYfnAiqdz7ReOOuYxaVzjIjRbV5o3PzYMGL7nPfd0I0OWh0ldFIRYNy91B99zxa+rqb1kyEQmPYvveb81DG22FfpxPWebgticV0Dqt1k54gT4/B1UwhdbK1ofYB3IYwdsz4zlTQhoBWMhlzIdjjAmCmoq88ANJoCvV5YYdgLF1gXCtobD0JiLFJS73ht2PmGWA17cBZTMQB7Zr5p0/dsYiaZBE9QlGAbTdFh6/vXt1VXPgqm69EFnozzit/dh853sO7q4cBrEDtB80HYT+8e0HUXlkYIfhfdIxLJDiGTCDLXLIxmqu/0e+XJJv4PVkclBzrPb6QY0B3Eoz3a19FFoda7tHVyHFFMg++XFI2lL1fXjOve9ZMVAqPfSPeHUfvXC+p1g0ac4+jEvPcCe9ojWizWzubdcTdwZOenfsOQvfR5yDvWC2/4je+7n56dASHOspzcmtihz7KgXFn8LEPNHlfbjg3bI0eckeXN6Qx76oGLEHT6Nzl1V7W/9JZn8VWYCnjWeqYb3G8OS/rZ1MWK4oiilHoQD2snkOuT2qxOUmsjqnw1ohiHhdL2DBPTlaJKhFOeoobnX9WUi1OTBkBQ1tqy3uafxkHojHx5bv8sOcYttTHYtJWKVKlG3sIYNPu2r9cIrckNvWUSkdZ0mOxy9X9868HRzdRNBTDIWhWf03Y7eP3VPbReer+mn61j1n4/eZhiTGlaOM/4aH0mXpEpkLpzuI6E+e4PsPdYGa9D1MS7PSoAjy3dA9wMTfbeWwN7fsblKCUca1ioj4WYNqQrx+IODE2Ls3NmfeNGnplb//HEad3Ec9PYtuwpVTBA/d29eWTY11UTkspW71fg6Y73bspvd6U2pw8jV9C5BijbdYQ+8ic1P0ypVIFKd25pPRG96vMNpaWsJCEUEPc7HbJ6j+bUpVasSsiMnH2txvueyg+Dj1QWVRKgST6kZlHs9rh229voeegvIuIiKGj2NP9Nbs/9fz0a6taibJF9PPQD/tm+1PSX9PtL109UC2S63TtbvpB5mGOTwgoWkbpQRuXOGInHyrbGZLwHODtdF9x7sNYgsHihrmvHL9Hj5qPbRjj4365F3swf71diBxr4ZwNysZYjjg2hx0ffyOWsbvKWYYdxLgCKHTa9X/vpZyT53fK7STnEA2P6x/LS72+WkuJ+lJjeakolBm2PVZH8fQlU0v2tqmxKFGv0Sn1QKXRFdHaUvb9bHJcHUfRFPUaxI4z07mE2oaH6bjVnYibfdyy5i0jak0vtCwz+PU8Pt6SbEX1GHOOpbAsQWnEfss89oayl+O1WTWyPIWKYvCoR/q4pXlLrp8SFRGrHEOqbfZ0fslxObo30yQd4cw6EVknSVudPH6fzrShqJTeMDeUN+w5U+cp+ORGzwbcSI+ViTCXU2qE/ftVYHv2EQH4rz6ixF8tjlT2+Qv2EWayUeqYXs8Ox+Ug1pGYogWsfbTSlkqQHPsVsjjfNreyQuvaE8q2GCpaPuz0UJZTuJyEJOeCyuKIYrbvox9dR7uWehkDQMe5ZqmnRGcwirzIly+lc2jiwaz11CtDw95pIS6F1kZ02c89au2EE7fMcHTfQse4PSHdb52Qi1abm3paKkUsO8v1ML0kJTyG8g/17FIcQ1rj4ujF1E703eROdmQdacBh2230rNXh6HbvE8xqdKlYoQbsn4A2nKauBInKAdnGJebYB3vXGo4bR9uB27iIFx49gal+GWmzjZSfoyr4fwFmE0sqI+QRYQAAAABJRU5ErkJggg==' });
let grainTile;
function grain() {
  if (grainTile) return grainTile;
  const o = grainTile = document.createElement('canvas'), n = o.width = o.height = 220, x = o.getContext('2d'), d = x.createImageData(n, n), R = rnd(9);
  for (let i = 0; i < d.data.length; i += 4) { const v = R() > .5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = R() * 255; }
  x.putImageData(d, 0, 0); return o;
}

function fit(cv) {
  const d = Math.min(2, devicePixelRatio || 1), b = cv.getBoundingClientRect(), w = Math.round(b.width * d), h = Math.round(b.height * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, b.width, b.height);
  return [c, b.width, b.height];
}

const draw = {
  // Fifteen overlapping pills. Where two overlap you get a full strip of colour; the leftover arcs stay faint.
  // Colour fades to nothing at the corners, so it sits on whatever the page colour is.
  spectrum(cv) {
    if (!GLASS.complete || !GLASS.naturalWidth) { GLASS.addEventListener('load', () => draw.spectrum(cv), { once: true }); return; }
    const [c, w, h] = fit(cv), S = cv._s ||= { x: .5, y: .5, k: 0 }, N = w < 90 ? 6 : 16, H = Math.min(h * .96, w * .92 * 1.237), W = H / 1.237, p = W / N, col = i => Math.round(i * 15 / (N - 1)), x0 = (w - W) / 2, y0 = (h - H) / 2;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    const pill = i => c.roundRect(x0 + i * p, y0, p * 2, H, p);
    const strip = (i, a) => {   // the pointer pulls nearby strips' colour towards it
      const near = Math.exp(-(((x0 + (i + .5) * p) / w - S.x) ** 2) / .018) * S.k, d = (S.y - .5) * near * H * .16;
      const o = Math.abs(d) + 2; c.globalAlpha = a; c.drawImage(GLASS, col(i) * 8 + .5, 0, 7, 64, x0 + i * p, y0 + d - o, p + .4, H + o * 2);
    };
    for (let i = 0; i < N - 1; i++) { c.save(); c.beginPath(); pill(i); c.clip(); strip(i, .3); strip(i + 1, .3); c.restore(); }
    for (let i = 0; i < N; i++) { c.save(); if (i) { c.beginPath(); pill(i - 1); c.clip(); } if (i < N - 1) { c.beginPath(); pill(i); c.clip(); } strip(i, i && i < N - 1 ? 1 : .5); c.restore(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; c.lineWidth = .7;
    for (let i = 0; i < N - 1; i++) { c.strokeStyle = 'rgba(255,255,255,.36)'; c.beginPath(); pill(i); c.stroke(); }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .02; c.fillStyle = c.createPattern(grain(), 'repeat'); c.fillRect(0, 0, cv.width, cv.height); c.restore(); c.globalCompositeOperation = 'source-over';
  },
  squares(cv, f) {
    const im = cv._im, inv = cv.dataset.inv; if (!im) return;
    const [c, w, h] = fit(cv), n = Math.round(w / 6.2), s = w / n, m = Math.ceil(h / s);
    const o = document.createElement('canvas'); o.width = n; o.height = m; const x = o.getContext('2d', { willReadFrequently: true });
    const k = Math.max(n / im.naturalWidth, m / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    x.drawImage(im, (n - iw) / 2, (m - ih) / 2, iw, ih);
    let px; try { px = x.getImageData(0, 0, n, m).data; } catch { return; }
    const R = rnd(5 + f);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const q = (j * n + i) * 4, r = px[q], g = px[q + 1], b = px[q + 2], red = r - Math.max(g, b) > 60;
      let v = inv ? (r * .3 + g * .59 + b * .11) / 255 : 1 - (r * .3 + g * .59 + b * .11) / 255; v = Math.max(0, Math.min(1, (v - .16) * 1.5)) + (red ? .25 : (R() - .5) * .07);
      const z = Math.round(v * 4) / 4 * s * .92; if (z < .8) continue;
      c.fillStyle = red ? '#f5310b' : inv ? '#fff' : '#0c0c0c'; c.fillRect(i * s + (s - z) / 2, j * s + (s - z) / 2, z, z);
    }
  },
  zebra(cv, f) {
    const [c, w, h] = fit(cv), t = f * .16 + .6, G = 34, x0 = w * .36, y0 = h * .55;
    c.fillStyle = '#0c0c0c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff';
    for (let i = -14; i < G + 14; i++) {
      c.beginPath(); c.lineWidth = h / G * .98;
      for (let x = -4; x <= w + 4; x += 4) {
        const y = i * h / G * 2 * .98, dx = (x - x0) / h, dy = (y - y0) / h, g = Math.exp(-(dx * dx * 3 + dy * dy * 2));
        const Y = y + h * (.2 * Math.sin(x / w * 5 + dy * 2.2 + t) + .34 * g * Math.sin(dx * 7 + dy * 3 - t));
        x < 0 ? c.moveTo(x, Y) : c.lineTo(x, Y);
      }
      c.stroke();
    }
  },
};

function glyph(cv, src) {
  const k = cv.dataset.glyph; let f = 0, timer;
  const paint = () => { if (cv.clientWidth > 4 && cv.clientHeight > 4) draw[k](cv, f); };
  if (k === 'squares') { const im = new Image(); im.onload = () => { cv._im = im; paint(); }; im.src = src; } else paint();
  new ResizeObserver(paint).observe(cv);
  if (k === 'spectrum') {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const p = cv.parentElement, to = { x: .5, y: .5, k: 0 }; let raf = 0;
    paint();
    const step = () => {
      const S = cv._s; let left = 0; if (!S) { raf = 0; return; }
      for (const q of ['x', 'y', 'k']) { const d = to[q] - S[q]; S[q] += d * .11; left = Math.max(left, Math.abs(d)); }
      paint(); raf = left > .002 && cv.isConnected ? requestAnimationFrame(step) : 0;
    };
    const aim = e => { const b = cv.getBoundingClientRect(); to.x = (e.clientX - b.left) / b.width; to.y = (e.clientY - b.top) / b.height; if (!to.k && cv._s && cv._s.k < .02) { cv._s.x = to.x; cv._s.y = to.y; } to.k = 1; raf ||= requestAnimationFrame(step); };
    p.addEventListener('pointerenter', aim); p.addEventListener('pointermove', aim);
    p.addEventListener('pointerleave', () => { to.k = 0; raf ||= requestAnimationFrame(step); });
    return;
  }
  // Hover redraws on twos: twelve new drawings a second, like the animatics.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const p = cv.parentElement;
    p.addEventListener('pointerenter', () => { clearInterval(timer); timer = setInterval(() => { f++; paint(); }, 83); });
    p.addEventListener('pointerleave', () => clearInterval(timer));
  }
}
/* ---------- wall graphics: glyph patches across the seams, open cells. Everything is drawn from the wall's own data. ---------- */
const { flair, setFlair } = (() => {
const LIME = '#c6ff1a', BLK = '#0b0c08', ORG = '#f5310b';
const hash = (x, y, s = 0) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ s * 83492791, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const box = (c, x, y, w, h) => c.fillRect(x, y, w, h);
// One glyph per cell, drawn on a unit square. `f` is the ink, `g` the ground showing through its holes.
const GL = {
  dot: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .13 * s, 0, 7); c.fill(); },
  bead: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .3 * s, 0, 7); c.fill(); },
  plus: (c, s) => { box(c, .1 * s, .46 * s, .8 * s, .08 * s); box(c, .46 * s, .1 * s, .08 * s, .8 * s); },
  star: (c, s) => { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 4, r = (i % 2 ? .1 : .6) * s; c.lineTo(.5 * s + r * Math.cos(a), .5 * s + r * Math.sin(a)); } c.fill(); },
  ring: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .42 * s, 0, 7); c.arc(.5 * s, .5 * s, .24 * s, 7, 0, true); c.fill('evenodd'); },
  eye: (c, s, g) => { box(c, .04 * s, .04 * s, .92 * s, .92 * s); c.fillStyle = g; c.beginPath(); c.arc(.5 * s, .5 * s, .33 * s, 0, 7); c.fill(); c.restore(); c.save(); c.beginPath(); c.arc(.5 * s, .5 * s, .14 * s, 0, 7); c.fill(); },
  nest: (c, s, g) => { box(c, .04 * s, .04 * s, .92 * s, .92 * s); c.fillStyle = g; box(c, .16 * s, .16 * s, .68 * s, .68 * s); c.restore(); c.save(); box(c, .32 * s, .32 * s, .36 * s, .36 * s); },
  hole: (c, s, g) => { box(c, 0, 0, s, s); c.fillStyle = g; c.beginPath(); c.arc(.5 * s, .5 * s, .2 * s, 0, 7); c.fill(); },
  cross: (c, s, g) => { box(c, 0, 0, s, s); c.fillStyle = g; GL.star(c, s); },
  check: (c, s) => { for (let j = 0; j < 4; j++) for (let i = j % 2; i < 4; i += 2) box(c, i * s / 4, j * s / 4, s / 4, s / 4); },
  hatch: (c, s) => { c.beginPath(); c.rect(0, 0, s, s); c.clip(); c.lineWidth = .09 * s; c.beginPath(); for (let i = -3; i < 5; i++) { c.moveTo(i * s / 4, s); c.lineTo(i * s / 4 + s, 0); } c.stroke(); },
  chev: (c, s) => { for (const k of [0, .42]) { c.beginPath(); [[.08, 0], [.32, 0], [.58, .5], [.32, 1], [.08, 1], [.34, .5]].forEach(([x, y]) => c.lineTo((x + k) * s, y * s)); c.fill(); } },
  arch: (c, s) => { box(c, 0, .5 * s, .3 * s, .5 * s); box(c, .7 * s, .5 * s, .3 * s, .5 * s); box(c, .2 * s, .2 * s, .6 * s, .3 * s); },
  knot: (c, s) => { box(c, 0, 0, .3 * s, .4 * s); box(c, .7 * s, 0, .3 * s, .4 * s); box(c, .2 * s, .35 * s, .6 * s, .3 * s); box(c, 0, .6 * s, .3 * s, .4 * s); box(c, .7 * s, .6 * s, .3 * s, .4 * s); },
  aster: (c, s) => { c.lineWidth = .08 * s; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, x = (.5 + .38 * Math.cos(a)) * s, y = (.5 + .38 * Math.sin(a)) * s; c.beginPath(); c.moveTo(.5 * s, .5 * s); c.lineTo(x, y); c.stroke(); c.beginPath(); c.arc(x, y, .1 * s, 0, 7); c.fill(); } },
  up: (c, s) => { box(c, .44 * s, .1 * s, .12 * s, .9 * s); c.lineWidth = .12 * s; c.beginPath(); c.moveTo(.12 * s, .46 * s); c.lineTo(.5 * s, .1 * s); c.lineTo(.88 * s, .46 * s); c.stroke(); },
  half: (c, s) => { c.beginPath(); c.arc(.5 * s, .5 * s, .44 * s, Math.PI / 2, Math.PI * 1.5); c.fill(); c.lineWidth = .06 * s; c.beginPath(); c.arc(.5 * s, .5 * s, .42 * s, 0, 7); c.stroke(); },
  full: (c, s) => box(c, -.3, -.3, s + .6, s + .6),
};
const glyphAt = (c, k, x, y, s, ink, ground = '#fff') => { c.save(); c.translate(x, y); c.fillStyle = c.strokeStyle = ink; c.save(); GL[k](c, s, ground); c.restore(); c.restore(); };
// Tone to glyph, light to heavy. Neighbouring blocks pick different families so the field reads as woven.
const TONE = [['dot', 'dot', 'dot'], ['plus', 'dot', 'dot'], ['star', 'bead', 'hatch'], ['ring', 'check', 'star'], ['eye', 'nest', 'check'], ['hole', 'cross', 'hole'], ['full', 'full', 'full']];
const mono = (c, t, x, y, ink, px = 11, al = 'left') => { c.fillStyle = ink; c.font = `400 ${px}px Martian, monospace`; try { c.fontStretch = 'semi-condensed'; } catch {} c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(t.toUpperCase(), x, y); return c.measureText(t.toUpperCase()).width; };
const pad = (n, k = 4) => String(Math.round(n)).padStart(k, '0');
// Code 39 bars.
const C39 = Object.fromEntries('0000110100 1100100001 2001100001 3101100000 4000110001 5100110000 6001110000 7000100101 8100100100 9001100100 A100001001 B001001001 C101001000 D000011001 E100011000 F001011000 G000001101 H100001100 I001001100 J000011100 K100000011 L001000011 M101000010 N000010011 O100010010 P001010010 Q000000111 R100000110 S001000110 T000010110 U110000001 V011000001 W111000000 X010010001 Y110010000 Z011010000 -010000101 .110000100 *010010100'.split(' ').map(s => [s[0], s.slice(1)]));
const bars = (c, t, x, y, w, h, ink) => { const seq = [...`*${t}*`].flatMap(ch => [...C39[ch] + '0'].map(b => b === '1' ? 2.6 : 1)), u = w / seq.reduce((a, b) => a + b, 0); c.fillStyle = ink; seq.forEach((b, i) => { if (i % 10 % 2 === 0) box(c, x, y, b * u, h); x += b * u; }); };
// Numerals with cut corners, on a 4 by 6 field.
const NUM = { 0: [[1, 0, 3, 0, 4, 1, 4, 5, 3, 6, 1, 6, 0, 5, 0, 1, 1, 0, 2, 0]], 1: [[.6, 1.2, 2, 0, 2, 6], [.4, 6, 3.6, 6]], 2: [[0, 1.5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 2.3, 0, 5.2, 0, 6, 4.4, 6]], 3: [[0, 1.3, 0, 1, 1, 0, 3, 0, 4, 1, 4, 2.2, 3.2, 3, 1.3, 3], [3.2, 3, 4, 3.8, 4, 5, 3, 6, 1, 6, 0, 5, 0, 4.7]], 4: [[3.1, 6.4, 3.1, 0, 2.6, 0, 0, 3.6, 0, 4.4, 4.4, 4.4]], 5: [[4.2, 0, 0, 0, 0, 2.6, 3, 2.6, 4, 3.6, 4, 5, 3, 6, 0, 6]], 6: [[3.7, 0, 1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 3.6, 3, 2.7, 0, 2.7]], 7: [[-.4, 0, 4, 0, 4, 1.2, 1.4, 6.4]], 8: [[1, 0, 3, 0, 4, 1, 4, 2.1, 3.1, 3, 4, 3.9, 4, 5, 3, 6, 1, 6, 0, 5, 0, 3.9, .9, 3, 0, 2.1, 0, 1, 1, 0, 2, 0], [.9, 3, 3.1, 3]], 9: [[.3, 6, 3, 6, 4, 5, 4, 1, 3, 0, 1, 0, 0, 1, 0, 2.4, 1, 3.3, 4, 3.3]] };
const digits = (c, t, x, y, h, ink) => { const u = h / 7; c.save(); c.strokeStyle = ink; c.lineWidth = u; c.lineJoin = 'bevel'; c.lineCap = 'butt'; for (const d of t) { for (const p of NUM[d]) { c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(x + (p[i] + .5) * u, y + (p[i + 1] + .5) * u); c.stroke(); } x += 5.7 * u; } c.restore(); return x; };

// A picture's pixels at 3px steps, cropped the way the tile crops it.
const shots = {};
const shot = src => shots[src] ||= new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.src = asset(src); });
const sampler = (im, w, h, z = 1, px = .5, py = .5) => {
  const n = Math.ceil(w / 3), m = Math.ceil(h / 3), o = document.createElement('canvas'); o.width = n; o.height = m; const x = o.getContext('2d', { willReadFrequently: true });
  const k = Math.max(n / im.naturalWidth, m / im.naturalHeight) * z, iw = im.naturalWidth * k, ih = im.naturalHeight * k; x.drawImage(im, (n - iw) * px, (m - ih) * py, iw, ih);
  const d = x.getImageData(0, 0, n, m).data;
  return (X, Y, s) => { let r = 0, g = 0, b = 0, q = 0; const st = Math.max(1, s / 9 | 0); for (let j = Y / 3 | 0; j < (Y + s) / 3 && j < m; j += st) for (let i = X / 3 | 0; i < (X + s) / 3 && i < n; i += st) { const p = (Math.max(0, j) * n + Math.max(0, i)) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2]; q++; } q ||= 1; return [r / q, g / q, b / q, (r * .3 + g * .59 + b * .11) / q / 255]; };
};
// Split a cell where the picture has detail, keep it whole where it is flat.
function mosaic(c, S, x, y, s, o) {
  const t = S(x, y, s), h = s / 2;
  if (s > o.min) { const q = [S(x, y, h)[3], S(x + h, y, h)[3], S(x, y + h, h)[3], S(x + h, y + h, h)[3]]; if (Math.max(...q) - Math.min(...q) > o.split) { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) mosaic(c, S, x + i * h, y + j * h, h, o); return; } }
  let v = o.dark ? t[3] : 1 - t[3]; v = Math.max(0, Math.min(1, (v - o.lo) / (o.hi - o.lo))) + (o.lift ? o.lift(x + h, y + h) : 0); if (v < .05) return;
  const L = Math.min(o.top ?? 6, Math.floor(v * 6.99)), fam = hash(x / o.fam | 0, y / o.fam | 0, 3) * 3 | 0;
  glyphAt(c, TONE[Math.max(0, L)][s <= 7 ? 0 : fam], x, y, s, o.ink ? o.ink(t, v) : LIME, o.ground);
}
const deep = ([r, g, b, l]) => { const k = l > .62 ? .62 / l : 1; return `rgb(${r * k | 0},${g * k | 0},${b * k | 0})`; };

/* Glyph patches. Each one starts where pictures meet and spreads across the seam, so two or three of them share it.
   Placed from the packed layout, so it holds at any width. KEEP is what a patch may not cover, as fractions of the picture. */
const KEEP = { mielgo: [[.27, 0, .77, 1]], onemore: [[.12, 0, .33, .7], [.38, 0, .72, .85], [.75, .05, .97, .75]], 'l-rat': [[.12, .1, .88, .9]], 'sv-3': [[.29, 0, .71, 1]], 'ls-1': [[.24, 0, .72, 1]], rise: [[.12, 0, .95, .86]], 'l-dialogue': [[.08, .1, .76, .95]], 'l-runner': [[.1, .02, .8, .97]], 'ls-2': [[.28, 0, .76, 1]], 'ego-3': [[.15, 0, .76, .92]], 'sv-1': [[.3, 0, .72, 1]], 'sv-2': [[.15, .2, .52, 1]], 'x-earth': [[.2, .04, .8, 1]], 'rise-2': [[.34, 0, .68, .95]], 'j-milk': [[.03, .55, .45, 1], [.33, 0, .7, 1]], 'l-vi': [[.38, .28, .76, .76]], 'pyp-2': [[.22, 0, .74, .95]], 'l-forest': [[.24, .26, .66, .97]], 'ego-1': [[.2, 0, .88, 1]], 'x-sphere': [[.1, 0, .9, 1]], 'rise-3': [[.13, 0, .86, 1]], 'l-faker': [[.08, .04, .92, .96]], 'ls-3': [[.24, 0, .76, 1]], 'x-garbage': [[.04, 0, .96, 1]] };
const STAIR = [[17, 13, 9, 5, 2], [11, 8, 5, 2], [7, 4, 2]];
// Small enough to read as a weave, light to heavy.
const WEAVE = [['dot', 'dot', 'dot'], ['plus', 'dot', 'plus'], ['star', 'plus', 'dot'], ['bead', 'star', 'ring'], ['ring', 'bead', 'star'], ['hole', 'ring', 'bead'], ['cross', 'hole', 'check']];
const plan = wall => {
  const U = narrow.matches ? 7 : 9, px = v => parseFloat(v) || 0, H = px(wall.style.height), T = $$('.tile', wall).filter(t => !t.hidden).map(t => { const s = t.style, w = WALL[+t.dataset.i], x = px(s.left), y = px(s.top); return { t, x, y, r: x + px(s.width), b: y + px(s.height) - (t.classList.contains('m') && wall.classList.contains('labels') ? 26 : 0), w: t.classList.contains('m') ? w : null, id: w && (w.img || w.vid) }; });
  for (const q of T) if (q.w) { const W = q.r - q.x, h = q.b - q.y, R = q.w.r[0] / q.w.r[1], k = Math.max(W, h * R), g = k / R; q.keep = (KEEP[q.id] || []).map(([a, b, c, d]) => [q.x + a * k - (k - W) / 2, q.y + b * g - (g - h) / 2, q.x + c * k - (k - W) / 2, q.y + d * g - (g - h) / 2]); }
  // Every corner of every picture, moved to the middle of the gap beside it.
  const seen = new Set(), P = []; for (const q of T) if (q.w) for (const x of [q.x - 2.5, q.r + 2.5]) for (const y of [q.y - 2.5, q.b + 2.5]) { const k = Math.round(x) + ',' + Math.round(y); if (!seen.has(k)) { seen.add(k); P.push([x, y]); } }
  const make = ([x, y], one) => {
    const sd = Math.round(x + y * 3), lean = hash(sd, 1) < .5, quads = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const q = T.find(q => q.w && x + sx * 12 > q.x && x + sx * 12 < q.r && y + sy * 12 > q.y && y + sy * 12 < q.b); if (!q) continue;
      const wide = sx < 0 ? x - q.x : q.r - x, tall = sy < 0 ? y - q.y : q.b - y, big = (sx === sy) === lean ? 0 : 1 + (hash(sd, sx + 2, sy + 2) * 2 | 0), rows = STAIR[narrow.matches ? Math.max(1, big) : big].flatMap((n, k) => [n * 2, Math.max(1, n * 2 - 1 - (hash(k, sd, sx + 5) * 3 | 0))]).slice(0, Math.max(2, Math.floor(tall * .42 / U)));
      let last = 1e9; const got = rows.map((n, j) => { let m = Math.min(n, last, Math.floor(wide * .62 / U)); const y0 = sy < 0 ? y - (j + 1) * U : y + j * U; for (const [a, b, c, d] of q.keep) if (y0 + U > b && y0 < d) { const near = sx < 0 ? x - c : a - x; m = Math.min(m, near < 0 && (sx < 0 ? x > a : x < c) ? 0 : near < 0 ? m : Math.floor(near / U)); } last = Math.max(0, m); return last; }); for (let j = got.length - 2; j >= 0; j--) got[j] = Math.min(got[j], got[j + 1] * 2 + 7);
      quads.push({ q, sx, sy, got, n: got.reduce((a, b) => a + b, 0) });
    }
    const use = one ? quads.sort((a, b) => b.n - a.n).slice(0, 1) : quads, full = new Map(); for (const u of use) full.set(u.q, (full.get(u.q) || 0) + u.n);
    const solid = [...full.values()].filter(n => n >= 26).length; return { x, y, use, U, sd, tiles: [...full.keys()], solid, n: [...full.values()].reduce((a, b) => a + b, 0) };
  };
  const all = P.map(p => make(p)).filter(p => p.solid >= 2).map(p => ({ ...p, score: Math.min(p.n, 330) * (p.solid > 2 ? 1.5 : 1) })).sort((a, b) => b.score - a.score), out = [], W = Math.max(...T.map(t => t.r)), far = (p, d) => out.every(o => Math.hypot((o.x - p.x) * .5, o.y - p.y) > d && !o.tiles.some(t => p.tiles.includes(t)));
  for (const p of all) if (out.length < Math.max(2, Math.round(H * W / 9.5e5)) && far(p, 430)) out.push(p);
  // Now and then, just a corner, well away from the rest.
  let lone = 0; for (const p of P.map(p => make(p, 1)).filter(p => p.n > 70 && p.y > 60).sort((a, b) => b.n - a.n)) if (lone < (H > 2600 ? 2 : 1) && far(p, 420)) { out.push(p); lone++; }
  return out;
};
async function weave(wall, look) {
  const run = wall._wv = {}, loud = look === 'c', dark = look !== 'a', ground = dark ? BLK : '#fff', ink = loud ? LIME : dark ? '#fff' : '#0c0c0c', made = [];
  for (const p of plan(wall)) {
    const { U, x, y, use, sd } = p, C = new Map(), key = (i, j) => i + ',' + j;
    for (const u of use) u.got.forEach((n, j) => { for (let i = 0; i < n; i++) C.set(key(u.sx < 0 ? -i - 1 : i, u.sy < 0 ? -j - 1 : j), u); });
    if (!C.size) continue; const K = [...C.keys()].map(k => k.split(',').map(Number)), x0 = Math.min(...K.map(k => k[0])), x1 = Math.max(...K.map(k => k[0])) + 1, y0 = Math.min(...K.map(k => k[1])), y1 = Math.max(...K.map(k => k[1])) + 1;
    const S = new Map(); for (const u of use) if (!S.has(u.q)) S.set(u.q, u.q.w.flip ? () => [0, 0, 0, .85] : sampler(await shot(u.q.w.img ? `media/wall/${u.q.id}.webp` : `media/wall/${u.q.id}.jpg`), u.q.r - u.q.x, u.q.b - u.q.y));
    if (wall._wv !== run || !wall.isConnected) return;
    const cv = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); cv.className = 'nx wv'; cv.setAttribute('aria-hidden', 'true'); cv.dataset.over = p.tiles.map(t => t.id).join(' '); cv.style.cssText = `left:${x + x0 * U}px;top:${y + y0 * U}px;width:${(x1 - x0) * U}px;height:${(y1 - y0) * U}px`; cv.width = (x1 - x0) * U * d; cv.height = (y1 - y0) * U * d;
    const c = cv.getContext('2d'); c.scale(d, d); c.translate(-x0 * U, -y0 * U); c.fillStyle = ground; for (const [i, j] of K) box(c, i * U - .3, j * U - .3, U + .6, U + .6);
    // The coordinates sit once, in the widest row by the seam.
    const top = use.slice().sort((a, b) => b.got[1] - a.got[1])[0], lab = `X${pad(Math.max(0, x))} Y${pad(Math.max(0, y))}`, lw = Math.ceil((lab.length * 7.4 + 10) / U), text = !narrow.matches && top.got[1] > lw + 3, inLab = (i, j) => text && (top.sy < 0 ? j < 0 && j >= -2 : j >= 0 && j < 2) && (top.sx < 0 ? i < 0 && i >= -lw : i >= 0 && i < lw);
    const picture = (i, j) => !C.has(key(i, j)) && T_in(use, x + (i + .5) * U, y + (j + .5) * U);
    for (const [i, j] of K) {
      if (inLab(i, j)) continue;
      // Heaviest against the picture, thinning towards the seam, and heavier where the picture is dark.
      let e = 6; for (let r = 1; r < 6 && e === 6; r++) if (picture(i + r, j) || picture(i - r, j) || picture(i, j + r) || picture(i, j - r)) e = r;
      const u = C.get(key(i, j)), l = S.get(u.q)(x + i * U - u.q.x, y + j * U - u.q.y, U)[3], v = .1 + .42 * (1 - (e - 1) / 5) + .5 * (dark ? l : 1 - l) + (hash(i, j, sd) - .5) * .2; if (v < .16) continue;
      glyphAt(c, WEAVE[Math.min(6, v * 6.2 | 0)][hash(i >> 2, j >> 1, sd) * 3 | 0], i * U, j * U, U, ink, ground);
    }
    if (text) mono(c, lab, top.sx < 0 ? -5 : 5, top.sy < 0 ? -5 : 13, ink, 11, top.sx < 0 ? 'right' : 'left');
    made.push(cv);
  }
  $$('.wv', wall).forEach(e => e.remove()); wall.append(...made);
}
const T_in = (use, x, y) => use.some(({ q }) => x > q.x && x < q.r && y > q.y && y < q.b);
// A picture printed as an ordered dither in one ink, with a spine.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
async function dither(t, w) {
  let cv = $('.nx', t); if (!cv) { cv = document.createElement('canvas'); cv.className = 'nx'; t.append(cv); }
  const im = await shot(w.img ? `media/wall/${w.img}.webp` : `media/wall/${w.vid}.jpg`); if (!cv.isConnected) return; const [c, W, H] = fit(cv); if (!W) return; const S = sampler(im, W, H), s = 3, spine = 18;
  c.fillStyle = BLK; box(c, 0, 0, W, H); c.fillStyle = LIME;
  for (let j = 0; j * s < H; j++) for (let i = 0; i * s < W; i++) { const l = S(i * s, j * s, 1)[3]; if (l * 1.05 > (BAYER[(j % 4) * 4 + i % 4] + .5) / 16) box(c, i * s, j * s, s - .6, s - .6); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) if (hash(i, j, 5) < 1 - (i + j) / 10) { c.fillStyle = BLK; box(c, i * 14, j * 14, 14, 14); glyphAt(c, ['eye', 'star', 'nest', 'bead'][hash(i >> 1, j, 8) * 4 | 0], i * 14, j * 14, 14, LIME, BLK); }
  c.fillStyle = LIME; box(c, W - spine, 0, spine, H); c.save(); c.translate(W - 5, H - 8); c.rotate(-Math.PI / 2); mono(c, `${w.title}`, 0, 0, BLK, 11); c.restore(); glyphAt(c, 'half', W - spine + 3, 5, 12, BLK, LIME);
}

/* Open cells in the grid. `at` is the piece they sit in front of. */
const CELLS = {
  b: [{ at: 1, k: 'count', r: [5, 3] }, { at: 4, k: 'index', r: [2, 1] }, { at: 8, k: 'field', src: 'l-runner', r: [5, 4], z: 1.1 }, { at: 12, k: 'tape', r: [14, 1], span: 2 }, { at: 15, k: 'open', r: [5, 3] }, { at: 20, k: 'field', src: 'x-earth', r: [3, 2], z: 1, py: .5 }, { at: 24, k: 'index', r: [5, 2] }, { at: 28, k: 'open', r: [2, 1] }],
  c: [{ at: 1, k: 'count', r: [5, 3] }, { at: 3, k: 'tape', r: [14, 1], span: 2 }, { at: 5, k: 'field', src: 'x-earth', r: [3, 2], z: 1, py: .5 }, { at: 9, k: 'index', r: [2, 1] }, { at: 13, k: 'field', src: 'l-runner', r: [1, 1], z: 1.1 }, { at: 17, k: 'open', r: [5, 2] }, { at: 22, k: 'tape', r: [14, 1], span: 2 }, { at: 25, k: 'field', src: 'sv-3', r: [4, 3], z: 1.25, py: .4 }, { at: 29, k: 'count', r: [5, 3] }],
};
const DITHER = ['rise-2', 'ego-3'];
const cell = {
  // How many pieces are up, in cut numerals over a woven ground.
  count(c, w, h, t, o) {
    const U = w / 20, n = String(WALL.filter(q => q.img || q.vid).length); c.fillStyle = LIME; box(c, 0, 0, w, h);
    for (let j = 0; j < h / U; j++) for (let i = 11; i < 20; i++) { const v = (i - 9) / 11 * .8 + Math.sin(i * .7 + j * .55) * .22, q = hash(i, j, 2); if (q < v) glyphAt(c, TONE[1 + Math.floor(q / v * 4)][hash(i / 3 | 0, j / 3 | 0, 7) * 3 | 0], i * U, j * U, U, BLK, LIME); }
    const H = h * .5, y = h * .2; digits(c, n, U, y, H, BLK); mono(c, w < 260 ? 'Pieces' : 'Pieces on the wall', U, y - 9, BLK); bars(c, 'LIAMHZ.COM', U, h - U * 2.1, w * .46, U * 1.2, BLK); glyphAt(c, 'star', w * .46 + U * 1.7, h - U * 2.1, U * 1.2, BLK, LIME);
  },
  // Contents, as a specimen of the glyph set with the real tallies.
  index(c, w, h, t, o) {
    const mine = WALL.filter(q => q.mine).length, posts = $$('.rail [data-lead]').length, rows = [['nest', 'Mine', mine], ['eye', 'Studies', WALL.filter(q => (q.img || q.vid) && !q.mine).length], ['knot', 'Posts', posts], ['aster', 'Songs', SONGS.length]], s = Math.min(30, h / 6.2), ink = '#0c0c0c';
    c.fillStyle = '#fff'; box(c, 0, 0, w, h); const lh = (h - 12) / 4; rows.forEach(([g, n, v], i) => { const y = 6 + i * lh + (lh - s) / 2; c.fillStyle = ink; if (i) box(c, 0, 6 + i * lh, w, 1); glyphAt(c, g, 0, y, s, i ? ink : ORG); mono(c, n, s + 14, y + s / 2 + 4, ink); if (w > 260) for (let k = 0; k < v; k++) glyphAt(c, 'full', w * .42 + k * 9, y + s * .2, 5, i ? ink : ORG); mono(c, pad(v, 3), w - 2, y + s / 2 + 4, ink, 11, 'right'); });
  },
  // Nothing much, on purpose: registration marks, where you are, one glyph.
  open(c, w, h, t, o) {
    const ink = '#0c0c0c', n = Math.max(4, Math.round(w / 56)), s = w / n, m = Math.floor(h / s); c.fillStyle = '#fff'; box(c, 0, 0, w, h);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) glyphAt(c, hash(i, j, 4) < .16 ? 'dot' : 'plus', i * s + s / 2 - 5, j * s + s / 2 - 5, 10, '#9a9a9a');
    const g = Math.min(58, h * .34), gx = (n >> 1) * s + s / 2 - g / 2, gy = (m >> 1) * s + s / 2 - g / 2; c.fillStyle = '#fff'; box(c, gx - 6, gy - 6, g + 12, g + 12); glyphAt(c, ['aster', 'eye', 'arch'][hash(t.offsetTop | 0, t.offsetLeft | 0) * 3 | 0], gx, gy, g, ORG);
    const row = (T, x, y, al) => { c.font = '400 11px Martian'; const W = c.measureText(T).width + 8; c.fillStyle = '#fff'; box(c, al === 'right' ? x - W : x, y - 12, W, 16); mono(c, T, x, y, ink, 11, al); };
    row(`X${pad(t.offsetLeft)}`, 0, 12); row(`Y${pad(t.offsetTop)}`, w, 12, 'right'); row(`${pad(w)}:${pad(h)}`, 0, h - 3);
  },
  // A picture from the wall, woven.
  async field(c, w, h, t, o) {
    const im = await shot(`media/wall/${o.src}.${o.src[0] === 'x' ? 'jpg' : 'webp'}`), U = w / 14, S = t._S = sampler(im, w, h, o.z, .5, o.py ?? .5), P = t._p; c.fillStyle = BLK; box(c, 0, 0, w, h);
    for (let j = 0; j < h / U; j++) for (let i = 0; i < 14; i++) mosaic(c, S, i * U, j * U, U, { min: U / 4, split: .11, lo: .1, hi: .9, fam: U * 2, ground: BLK, dark: true, lift: P && ((x, y) => Math.hypot(x - P[0], y - P[1]) < 58 ? .3 : 0) });
  },
  // A ticker of what is on the site.
  tape(c, w, h, t, o) {
    const items = [...$$('[data-lead] .t').map(e => e.textContent), ...SONGS.map(s => `${s.title} ${s.bpm ? Math.round(s.bpm) + ' BPM' : ''}`)], G = ['knot', 'nest', 'arch', 'half', 'aster', 'eye', 'star', 'chev']; c.fillStyle = BLK; box(c, 0, 0, w, h);
    const s = h * .5, y = (h - s) / 2; let x = -(o.x || 0), first = x;
    for (let r = 0; r < 4 && x < w; r++) { items.forEach((it, i) => { const W = (o.w ||= {})[it] ||= (c.font = '400 14px Martian, monospace', c.measureText(it.toUpperCase()).width + s + 14 + 34); if (x + W > 0 && x < w) { glyphAt(c, G[i % 8], x, y, s, LIME, BLK); const wd = mono(c, it, x + s + 14, h / 2 + 5, LIME, 14); } x += W; }); if (!r) o.len = x - first; }
  },
};
async function flair(wall) {
  const look = wall.dataset.flair || '';
  if (wall.classList.contains('moving')) { clearTimeout(wall._after); wall._after = setTimeout(() => flair(wall), 620); }   // sizes are only true once tiles land
  for (const t of $$('.tile', wall)) {
    if (t._o) { const cv = $('canvas', t), [c, w, h] = fit(cv); if (w && h) await cell[t._o.k](c, w, h, t, t._o); continue; }
    const w = WALL[+t.dataset.i]; if (!w || !t.classList.contains('m')) continue; w.i = +t.dataset.i;
    if (look === 'c' && DITHER.includes(w.img)) dither(t, w); else $('.nx', t)?.remove();
  }
  if ('adc'.includes(look || '-')) weave(wall, look); else { wall._wv = null; $$('.wv', wall).forEach(e => e.remove()); }
}
function setFlair(wall, look) {
  $$('.fx', wall).forEach(t => t.remove()); $$('.nx', wall).forEach(t => t.remove()); clearInterval(wall._tick); wall.dataset.flair = look;
  for (const o of CELLS[look] || []) {
    const t = document.createElement('div'); t.className = 'tile fx'; Object.assign(t.dataset, { r: o.r[0] / o.r[1], span: o.span || 1, mine: 1, h: 2, kind: o.k }); t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<canvas></canvas>'; t._o = { ...o };
    $(`.tile[data-i="${o.at}"]`, wall)?.before(t);
    const draw = () => { const [c, w, h] = fit($('canvas', t)); if (w && h) cell[o.k](c, w, h, t, t._o); };
    if (o.k === 'field') { t.onpointermove = e => { const b = t.getBoundingClientRect(), n = [e.clientX - b.left, e.clientY - b.top]; if (t._p && Math.hypot(n[0] - t._p[0], n[1] - t._p[1]) < 12) return; t._p = n; draw(); }; t.onpointerleave = () => { t._p = null; draw(); }; }
  }
  // The ticker steps on twos, like the animatics.
  if (!still) wall._tick = setInterval(() => { if (!wall.isConnected) return clearInterval(wall._tick); for (const t of $$('.fx[data-kind=tape]', wall)) { const b = t.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue; const o = t._o; o.x = ((o.x || 0) + 4) % (o.len || 1e9); const [c, w, h] = fit($('canvas', t)); if (w) cell.tape(c, w, h, t, o); } }, 83);
  pack(wall);
}
return { flair, setFlair };
})();
/* ---------- the deck: one player for the whole site, four stems in step ---------- */
const STEMS = ['vocals', 'drums', 'bass', 'other'];
const Deck = new class extends EventTarget {
  paused = true; at = 0; bufs = new Map(); mute = {}; solo = null; vis = { vocals: 1, drums: 1, bass: 1, other: 1 }; touched = false; ghost = 0;
  on(s) { return this.solo ? this.solo === s : !this.mute[s]; }
  get dur() { return SONGS[song].dur; }
  get currentTime() { return this.paused ? this.at : Math.min(this.dur, Math.max(0, this.ctx.currentTime - this.t0)); }
  set currentTime(v) { this.touched = true; this.at = Math.max(0, Math.min(this.dur - .05, v)); if (!this.paused) this.start(); this.emit('seeked'); }
  // Before anyone presses play, drawings show a moment from inside the song instead of a blank start.
  // A hovered song that makes no sound yet runs on the wall clock instead (ghost).
  get shown() { return this.ghost ? this.ghosted : this.touched ? this.currentTime : SONGS[song].cue; }
  get ghosted() { return (performance.now() - this.ghost) / 1e3 % this.dur; }
  get idle() { return this.paused || !!this.ghost; }
  emit(e) { this.dispatchEvent(new Event(e)); }
  wake() {
    if (this.ctx) return this.ctx.resume();
    const c = this.ctx = new (window.AudioContext || webkitAudioContext)(), out = this.out = c.createGain(), sp = c.createChannelSplitter(2); this.g = {};
    for (const s of STEMS) { this.g[s] = c.createGain(); this.g[s].connect(out); }
    out.connect(c.destination); out.connect(sp); this.an = [0, 1].map(i => { const a = c.createAnalyser(); a.fftSize = 2048; a.smoothingTimeConstant = .7; a.minDecibels = -78; a.maxDecibels = -14; sp.connect(a, i); return a; });
    this.levels(); return c.resume();
  }
  levels() { if (this.g) for (const s of STEMS) this.g[s].gain.setTargetAtTime(this.on(s) ? 1 : 0, this.ctx.currentTime, .015); this.emit('levels'); }
  whole() { this.solo = null; this.mute = {}; this.levels(); }
  load(k) {
    if (!this.bufs.has(k)) this.bufs.set(k, Promise.all(STEMS.map(async s => {
      const u = asset(`media/music/${SONGS[k].k}-${s}.m4a`); let b;
      if (u.startsWith('data:')) { const r = atob(u.slice(u.indexOf(',') + 1)); b = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); b = b.buffer; } else b = await (await fetch(u)).arrayBuffer();
      return this.ctx.decodeAudioData(b);
    })).catch(e => { this.bufs.delete(k); throw e; }));
    return this.bufs.get(k);
  }
  halt() { this.src?.forEach(s => { s.onended = null; try { s.stop(); } catch { } }); this.src = null; }
  start() {
    this.halt(); const c = this.ctx, when = c.currentTime + .03; this.t0 = when - this.at;
    this.src = this.now.map((b, i) => { const s = c.createBufferSource(); s.buffer = b; s.connect(this.g[STEMS[i]]); s.start(when, this.at); return s; });
    this.src[0].onended = () => { this.pause(); this.at = 0; this.emit('ended'); };
  }
  async play() {
    const id = this.id = {}, k = song; this.touched = true; this.emit('busy');
    try { await this.wake(); const b = await this.load(k); if (this.id !== id) return; this.now = b; if (this.ghost) { this.at = this.ghosted; this.ghost = 0; } this.paused = false; this.start(); this.emit('play'); } catch (e) { console.warn('audio', e); this.emit('pause'); }
  }
  pause() { this.id = null; if (!this.paused) { this.at = this.currentTime; this.paused = true; this.halt(); } this.emit('pause'); }
  // How loud a stem is at a moment, following the mute buttons so the picture always matches the sound.
  env(s, t) { const e = SONGS[song].env[s], i = t * 50, a = i | 0; if (t < 0 || a >= e.length) return 0; const p = parseInt(e[a], 36), q = parseInt(e[Math.min(e.length - 1, a + 1)], 36); return (p + (q - p) * (i - a)) / 35 * this.vis[s]; }
};

/* ---------- instruments: each one reads the same song its own way ---------- */
const MONO = (s = 11, w = 400) => `${w} ${s}px Martian, monospace`, HAIR = '#dcdcdc', DIM = '#707070';
const hash = n => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const barLen = S => 240 / S.bpm, barOf = (S, t) => Math.floor((t - S.bar0) / barLen(S)), firstBar = S => barOf(S, .05);
const chordAt = (S, t) => S.chords.find(c => t >= c[0] && t < c[1]) || S.chords.at(-1);
const mix = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.round(255 + (v - 255) * k); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

// A whole song in one drawing, painted once and kept until the song, the size or the mix changes.
const kept = new WeakMap();
function reel1(c, w, h, S, mix, paint) {
  let o = kept.get(c); if (!o) kept.set(c, o = { cv: document.createElement('canvas') }); const d = Math.min(2, devicePixelRatio || 1, 12000 / w), id = [S.k, w, h, d, mix].join();
  if (o.id !== id) { o.id = id; o.cv.width = Math.max(1, w * d); o.cv.height = Math.max(1, h * d); const g = o.cv.getContext('2d'); g.scale(d, d); paint(g); } return o.cv;
}
const FAINT = .28;
// At rest there is no sound to read, so the small scope and vector draw the notes of the moment instead: their pitches, as loud as their part is there.
const hum = (S, t, ch) => { const d = new Float32Array(1024); for (const s of ['vocals', 'bass', 'other']) { const v = Deck.env(s, t) * .5; if (v < .01) continue; const L = S.notes[s].filter(n => n[0] <= t && n[0] + n[1] > t - .4).slice(-3); L.forEach((n, k) => { const f = 440 * 2 ** ((n[2] - 69) / 12) * Math.PI * 2 / 44100; for (let i = 0; i < 1024; i++) d[i] += v / L.length * (Math.sin(f * i + ch * (.5 + k * .9)) + .3 * Math.sin(f * 2 * i + ch)); }); } return d; };
const gear = {
  pic: (c, w, h, S, t) => picture(c, w, h, S, t),
  // Four stems, each drawn in its own hand, moving past a fixed line on the same clock as the notes below. Colour is loudness.
  // Solid once heard, faint before. The clip is joined end to end, so the strip is full from the first second.
  stems(c, w, h, S, t) {
    const gut = w < 300 ? 0 : 38, full = w + gut, pps = full / (barLen(S) * 4), now = full * .3 - gut, W = S.dur * pps;
    const im = reel1(c, W, h, S, STEMS.map(s => Deck.vis[s].toFixed(2)).join(), g => {
      const lh = h / 4, heat = v => v > .62 ? S.a : v > .34 ? S.b : v > .1 ? INK : '#9b9b9b', top = (s, x, d) => { let m = 0; for (let q = 0; q < 4; q++) m = Math.max(m, Deck.env(s, (x + d * q / 4) / pps)); return m; };
      STEMS.forEach((s, l) => {
        const m = lh * (l + .5);
        if (s === 'vocals') for (let p = 0; p < 4; p++) { let y0 = m; for (let x = 0; x <= W; x += 1.5) { const v = top(s, x, 1.5), y = m + v * lh * .46 * Math.sin(x * .2 + p * .5) * (1 - p * .2); if (x) { g.globalAlpha = 1 - p * .22; g.strokeStyle = heat(v); g.lineWidth = p ? .7 : 1.2; g.beginPath(); g.moveTo(x - 1.5, y0); g.lineTo(x, y); g.stroke(); } y0 = y; } }
        else if (s === 'drums') for (let x = 0; x < W; x += 3) { const v = top(s, x, 3), H = Math.max(1, v * lh * .88); g.fillStyle = heat(v); g.fillRect(x, m - H / 2, 1.5, H); }
        else if (s === 'bass') for (let x = 0; x < W; x += 1.5) { const v = top(s, x, 1.5), H = Math.max(1, v * lh * .6); g.fillStyle = heat(v); g.fillRect(x, m - H / 2, 1.7, H); }
        else for (let x = 0; x < W; x += 4) { const v = top(s, x, 4), n = Math.round(v * lh * .44 / 3.5); g.fillStyle = heat(v); for (let q = -n; q <= n; q++) g.fillRect(x, m + q * 3.5 - .9, 1.8, 1.8); }
        g.globalAlpha = 1;
      });
    });
    const at = (a, z) => { c.save(); c.beginPath(); c.rect(a, 0, z - a, h); c.clip(); for (let x = now - t * pps - W; x < z; x += W) if (x + W > a) c.drawImage(im, x, 0, W, h); c.restore(); };
    c.globalAlpha = FAINT; at(now, w); c.globalAlpha = 1; at(0, now);
    const f = c.createLinearGradient(0, 0, now * .7, 0); f.addColorStop(0, '#fff'); f.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = f; c.fillRect(0, 0, now * .7, h); c.fillStyle = INK; c.fillRect(now | 0, 0, 1.5, h);
  },
  // Notes: four bars wide, voice, bass and everything else, with the chord on top and the drums underneath.
  roll(c, w, h, S, t) {
    const bl = barLen(S), span = bl * 4, x0 = w * .3, X = q => x0 + (q - t) / span * w, th = 1, sm = w < 300, dh = sm ? 17 : 30, all = [...S.notes.vocals, ...S.notes.bass, ...S.notes.other].map(n => n[2]), lo = Math.min(...all) - 1, hi = Math.max(...all) + 1, rh = (h - th - dh) / (hi - lo + 1), Y = m => th + (hi - m) * rh, a = t - x0 / w * span, z = a + span;
    c.fillStyle = '#f3f3f3'; for (let m = lo; m <= hi; m++) if ([1, 3, 6, 8, 10].includes(m % 12)) c.fillRect(0, Y(m), w, rh);
    c.font = MONO(); c.textBaseline = 'middle';
    for (let b = barOf(S, a); b <= barOf(S, z); b++) for (let q = 0; q < 4; q++) { const x = X(S.bar0 + (b + q / 4) * bl) | 0; c.fillStyle = q ? '#ececec' : '#bdbdbd'; c.fillRect(x, q ? th : 0, 1, h);  }
for (const [p, q] of S.chords) { if (q < a || p > z) continue; const x = X(p); c.fillStyle = '#e2e2e2'; c.fillRect(x | 0, 0, 1, th); }
    for (const [s, col, H] of [['other', S.b, .8], ['bass', INK, 1.3], ['vocals', S.a, 1.3]]) for (const [p, d, m] of S.notes[s]) {
      if (p + d < a || p > z) continue; const live = t >= p && t < p + d, x = X(p), hh = Math.max(2.5, rh * H) ; c.globalAlpha = (live ? 1 : p > t ? .42 : .62) * (.12 + .88 * Deck.vis[s]); c.fillStyle = col; c.fillRect(x, Y(m) + (rh - hh) / 2, Math.max(2, d / span * w - 1), hh);
    }
    c.globalAlpha = 1; for (const [p, band, v] of S.hits) { if (p < a || p > z) continue; const live = t >= p && t < p + .1, s = sm ? 2 : 3; c.globalAlpha = .15 + .85 * Deck.vis.drums; c.fillStyle = p < t ? INK : '#b4b4b4'; c.fillRect(X(p) - s / 2, h - (sm ? 3 : 5) - band * (sm ? 5 : 8) - s / 2, s, s); }
    c.globalAlpha = 1; c.fillStyle = '#bdbdbd'; c.fillRect(0, h - dh + 1, w, 1); c.fillStyle = INK; c.fillRect(x0 | 0, 0, 1.5, h);
  },
  // Every sixteenth of the song against twelve bands, left ear above and right ear below: the whole song, with a line travelling through it.
  dots(c, w, h, S, t) {
    const st = barLen(S) / 16, k = (Deck.vis.vocals + Deck.vis.drums + Deck.vis.bass + Deck.vis.other) / 4, N = Math.min(Math.ceil(S.dur / st), Math.floor(w / Math.max(3.1, h / 25 * .95))), sx = w / N, s = h / 25;
    const im = reel1(c, w, h, S, k.toFixed(2), g => {
      for (let i = 0; i < N; i++) { const a = Math.floor((i / N * S.dur - S.bar0) / st), z = Math.max(a + 1, Math.floor(((i + 1) / N * S.dur - S.bar0) / st)); for (let ch = 0; ch < 2; ch++) for (let b = 0; b < 12; b++) { const G = S.dots[ch][b]; let v = 0; for (let q = Math.max(0, a); q < z && q < G.length; q++) v = Math.max(v, parseInt(G[q], 36) / 35); g.fillStyle = v < .06 ? '#c4c4c4' : b < 4 ? INK : b < 8 ? S.a : S.b; g.beginPath(); g.arc((i + .5) * sx, h / 2 + (ch ? 1 : -1) * (b + .75) * s, Math.max(.45, v * Math.min(sx, s * 1.15) * .5 * k), 0, 7); g.fill(); } }
    });
    const x = Math.max(0, Math.min(w, t / S.dur * w)); c.globalAlpha = FAINT; c.drawImage(im, 0, 0, w, h); c.globalAlpha = 1;
    if (x > .5) { const q = im.width / w; c.clearRect(0, 0, x, h); c.drawImage(im, 0, 0, x * q, im.height, 0, 0, x, h); } c.fillStyle = INK; c.fillRect(Math.min(w - 1.5, x), 0, 1.5, h);
  },
  scope(c, w, h, S, t) {
    c.strokeStyle = '#ececec'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(w * i / 4 | 0, 0); c.lineTo(w * i / 4 | 0, h); c.moveTo(0, h * i / 4 | 0); c.lineTo(w, h * i / 4 | 0); c.stroke(); }
    [['#a8a8a8', 1], [S.a, 0]].forEach(([col, k]) => { const a = Deck.an?.[k], d = new Float32Array(1024); if (a && !Deck.idle) a.getFloatTimeDomainData(d); else if (w < 300) d.set(hum(S, t, k)); let o = 0; while (o < 400 && !(d[o] <= 0 && d[o + 1] > 0)) o++; c.strokeStyle = col; c.lineWidth = k ? 1 : 1.6; c.beginPath(); for (let i = 0; i < 560; i += 2) c[i ? 'lineTo' : 'moveTo'](i / 560 * w, h / 2 - d[(o + i) % 1024] * h * .46); c.stroke(); });
  },
  spectrum(c, w, h, S, t) {
    const sm = w < 100, n = w < 40 ? 7 : sm ? 12 : 32, d = new Uint8Array(1024), a = Deck.an?.[0]; if (a && !Deck.idle) a.getByteFrequencyData(d); let bi = 0, bv = 0; const v = Array.from({ length: n }, (_, i) => { const p = 2 * Math.pow(340, i / n) | 0, q = Math.max(p + 1, 2 * Math.pow(340, (i + 1) / n) | 0); let m = 0; for (let j = p; j < q; j++) m = Math.max(m, d[j]); m = Math.pow(m / 255, 1.8); if (sm && Deck.idle) { const G = S.dots[0][i]; m = parseInt(G[Math.max(0, Math.min(G.length - 1, (t - S.bar0) / barLen(S) * 16 | 0))], 36) / 35 * (i < 4 ? Deck.vis.bass : i < 8 ? Deck.vis.vocals : Deck.vis.drums); } if (m > bv) { bv = m; bi = i; } return m; });
    if (Deck.pk?.length !== n) Deck.pk = Array(n).fill(0); const pk = Deck.pk; v.forEach((m, i) => { pk[i] = Math.max(m, pk[i] - .012); const s = w / n; c.fillStyle = i === bi && bv ? S.a : INK; c.fillRect(i * s, h - 1 - m * (h - 6), s - 1.5, m * (h - 6) + 1); c.fillStyle = S.a; c.fillRect(i * s, h - 4 - pk[i] * (h - 6), s - 1.5, 1.5); });
  },
  vector(c, w, h, S, t) {
    const r = Math.min(w, h) / 2 - 2, x = w / 2, y = h / 2; c.strokeStyle = HAIR; c.lineWidth = 1; for (const k of [1, .5]) { c.beginPath(); c.arc(x, y, r * k, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(x - r * .7, y - r * .7); c.lineTo(x + r * .7, y + r * .7); c.moveTo(x + r * .7, y - r * .7); c.lineTo(x - r * .7, y + r * .7); c.stroke();
    const rest = !Deck.an || Deck.idle; if (rest && w >= 100) return; const [l, q] = rest ? [hum(S, t, 0), hum(S, t, 1)] : Deck.an.map(a => { const d = new Float32Array(1024); a.getFloatTimeDomainData(d); return d; }); c.strokeStyle = S.a; c.lineWidth = .8; c.beginPath(); for (let i = 0; i < 1024; i += 2) { const z = w < 100 && !rest ? .62 : 1, a = (l[i] - q[i]) * r * 1.1 * z, b = (l[i] + q[i]) * r * .62 * z; c[i ? 'lineTo' : 'moveTo'](x + a, y - b); } c.stroke();
  },
};

/* ---------- the picture: a collage that keeps building for about ten seconds, then hands over to the next one ----------
   A scene opens as a smear of its own first shot, comes into focus in pieces, and from then on every drum hit cuts, pastes, eats or drags
   something. Nothing is wiped until the next scene, so the panel is always the sum of what the song has done to it. */
const kits = {}; const kit = S => { let k = kits[S.k]; if (!k) { k = kits[S.k] = { im: new Image(), fg: new Image(), sort: {}, fig: {} }; for (const [p, u] of [['im', ''], ['fg', '-fig']]) { k[p].onload = () => dispatchEvent(new Event('song')); k[p].src = asset(`media/music/${S.k}${u}.webp`); } } return k.im.naturalWidth && k.fg.naturalWidth ? k : null; };
const leaf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const sceneBars = S => Math.max(4, Math.round(10 / barLen(S)));
// The cues: every drum hit, plus eighth notes wherever the drums leave a hole, so quiet passages keep moving too.
const cues = (S, drums) => (S.cues ||= {})[drums] ||= (() => {
  const L = drums ? S.hits.map(([t, b, v]) => [t, b, v]) : [], st = barLen(S) / 8;
  for (let t = S.bar0; t < S.dur; t += st) if (t >= 0 && !L.some(q => Math.abs(q[0] - t) < st * .6)) L.push([t, Math.round((t - S.bar0) / st) % 4 ? 2 : 1, .5]);
  L.sort((a, b) => a[0] - b[0]); return L.filter((q, i) => !i || q[0] - L[i - 1][0] > .055 || q[1] < 2);
})();
// One shot with every row of pixels sorted dark to light, in runs.
function smear(K, s) {
  if (K.sort[s]) return K.sort[s]; const n = 150, m = 170, o = leaf(n, m), x = o.getContext('2d', { willReadFrequently: true }), fw = K.im.naturalWidth / 3, fh = K.im.naturalHeight / 2;
  x.drawImage(K.im, s % 3 * fw, (s / 3 | 0) * fh, fw, fh, 0, 0, n, m); const D = x.getImageData(0, 0, n, m), d = D.data;
  for (let j = 0; j < m; j++) for (let i = 0; i < n;) { const run = Math.min(n - i, 40 + hash((j >> 2) * 31 + i * 7 + s) * 130 | 0), px = []; for (let q = 0; q < run; q++) { const p = (j * n + i + q) * 4; px.push([d[p], d[p + 1], d[p + 2]]); } px.sort((a, b) => a[0] * .3 + a[1] * .6 + a[2] * .1 - b[0] * .3 - b[1] * .6 - b[2] * .1); px.forEach((c, q) => { const p = (j * n + i + q) * 4; d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; }); i += run; }
  x.putImageData(D, 0, 0); return K.sort[s] = o;
}
// A figure three ways: as shot with a thin outline, greyed flat, and as a solid shape.
function figure(K, S, i) {
  if (K.fig[i]) return K.fig[i]; const n = K.fg.naturalHeight, src = leaf(n, n), x = src.getContext('2d'); x.drawImage(K.fg, i * n, 0, n, n, 0, 0, n, n);
  const flat = (col, a = 1) => { const o = leaf(n, n), c = o.getContext('2d'); c.drawImage(src, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, n, n); return o; };
  const w = flat('#fff'), out = img => { const o = leaf(n, n), c = o.getContext('2d'); for (let q = 0; q < 8; q++) c.drawImage(w, Math.cos(q * .785) * 2.5, Math.sin(q * .785) * 2.5); c.drawImage(img, 0, 0); return o; };
  const d = x.getImageData(0, 0, n, n).data; let top = n; for (let p = 3; p < d.length; p += 4) if (d[p] > 90) { top = (p >> 2) / n | 0; break; }
  return K.fig[i] = { n, top: top / n, looks: [out(src), out(flat('#8b93a6', .62)), out(flat(S.b, .8)), out(flat('#f4f6fa', .72))] };
}
const plates = new WeakMap();
function plate(key, S, K, t, ow, oh, drums) {
  let P = plates.get(key); if (!P) plates.set(key, P = {});
  const len = sceneBars(S) * barLen(S), n = Math.floor((t - S.bar0) / len), id = [S.k, n, ow, oh, drums].join(), t0 = S.bar0 + n * len, Q = cues(S, drums), order = [0, 2, 4, 1, 5, 3], N = ((n % 6) + 6) % 6, base = order[N], next = order[(N + 1) % 6];
  if (P.id !== id || t < P.t - .001) { P.id = id; P.o ||= leaf(1, 1); P.o.width = ow; P.o.height = oh; P.i = Q.findIndex(q => q[0] >= t0); if (P.i < 0) P.i = Q.length; P.chain = null; P.fresh = true; }
  P.t = t; const c = P.o.getContext('2d'), fw = K.im.naturalWidth / 3, fh = K.im.naturalHeight / 2, gx = ow / 12, gy = oh / 15, cell = Math.max(4, Math.round(ow / 56));
  const shot = (s, x, y, w, h, z = 1, ox = .5, oy = .5) => { const k = Math.max(w / fw, h / fh) * z, sw = w / k, sh = h / k; c.drawImage(K.im, s % 3 * fw + (fw - sw) * ox, (s / 3 | 0) * fh + (fh - sh) * oy, sw, sh, x, y, w, h); };
  const real = (x, y, w, h) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); shot(base, 0, 0, ow, oh); c.restore(); };
  const smooth = (s, y = 0, h = oh) => { const o = smear(K, s); c.drawImage(o, 0, y / oh * o.height, o.width, h / oh * o.height, 0, y, ow, h); };
  if (P.fresh) { P.fresh = false; smooth(base); }
  const drag = (y, h, d) => { c.drawImage(P.o, 0, y, ow, h, d, y, ow, h); if (d > 0) c.drawImage(P.o, d, y, 2, h, 0, y, d, h); else c.drawImage(P.o, ow + d - 2, y, 2, h, ow + d, y, -d, h); };
  const pull = (x, y, w, h) => c.drawImage(P.o, x, y, 2, h, x, y, w, h);   // one column stretched into streaks
  const INKS = [S.a, S.b, '#e9eef4', S.a, INK];
  const eat = (x, y, w, h, col, th, up) => { const nx = Math.ceil(w / cell), ny = Math.ceil(h / cell), o = P.s ||= leaf(1, 1); o.width = nx; o.height = ny; const q = o.getContext('2d', { willReadFrequently: true }); q.drawImage(P.o, x, y, nx * cell, ny * cell, 0, 0, nx, ny); const d = q.getImageData(0, 0, nx, ny).data; c.fillStyle = col; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const p = (j * nx + i) * 4, l = (d[p] * .3 + d[p + 1] * .6 + d[p + 2] * .1) / 255; if (up ? l > th : l < th) c.fillRect(x + i * cell, y + j * cell, cell + .5, cell + .5); } };
  const sheet = (x, y, w, h, r) => { const f = Math.max(5, ow / 88); c.fillStyle = r(20) < .6 ? '#e6edf2' : S.b; c.fillRect(x, y, w, h); c.fillStyle = r(20) < .6 ? '#20242c' : '#fff'; c.font = `400 ${f}px Martian, monospace`; c.textBaseline = 'top'; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const L = S.notes.other, k0 = r(21) * L.length | 0; for (let i = 0; (i + 1.2) * f * 1.5 < h; i++) { const e = L[(k0 + i) % L.length]; c.fillText(`${e[0].toFixed(2).padStart(5, '0')} ${chordAt(S, e[0])[3].padEnd(7)} ${e[2]} ${'.'.repeat(1 + e[1] * 12 | 0)}`, x + f, y + f * (.7 + i * 1.5)); } c.restore(); };
  const frame = (x, y, w, h, r) => { c.strokeStyle = r(24) < .7 ? '#fff' : INK; c.lineWidth = Math.max(1, ow / 480); c.strokeRect(x + .5, y + .5, w, h); const f = Math.max(5, ow / 72), T = `${(r(25) * 999 | 0)}.${(r(26) * 99 | 0)}`; c.font = `400 ${f}px Martian, monospace`; c.textBaseline = 'top'; c.fillStyle = INK; c.fillRect(x, y - f * 1.5, f * T.length * .72 + f, f * 1.5); c.fillStyle = '#fff'; c.fillText(T, x + f * .4, y - f * 1.3); };
  const mini = (s, x, y, w, h, r) => { shot(s, x, y, w, h, 1 + r(9) * .7, r(10), r(11)); };
  for (; P.i < Q.length && Q[P.i][0] <= t; P.i++) {
    const [q, b, v] = Q[P.i], sd = Math.round(q * 1000), r = j => hash(sd + j * 7919), p = (q - t0) / len; if (p >= 1) break;
    const X = (r(1) * 11 | 0) * gx, Y = (r(2) * 14 | 0) * gy, other = [0, 1, 2, 3, 4, 5].filter(s => s !== base), s = other[r(3) * 5 | 0];
    if (p < .2) {                                                                   // coming into focus
      if (b === 0) real(0, Y, ow, (2 + (r(4) * 4 | 0)) * gy); else if (b === 1) { real(X - gx * 2, Y - gy, (5 + r(4) * 6) * gx, (3 + (r(5) * 5 | 0)) * gy); if (r(6) < .5) mini(s, X, Y, gx * 3, gy * 3, r); } else real(X, Y, (2 + (r(4) * 6 | 0)) * gx, (1 + (r(5) * 2 | 0)) * gy);
      if (r(7) < .35) drag((r(8) * 15 | 0) * gy, gy * (.3 + r(9)), (r(10) - .5) * ow * .5); continue;
    }
    if (p > .8 && b < 2) { const z = .5 + .5 * Math.min(1, (p - .8) / .16), w = z * ow, h = z * oh; shot(next, (ow - w) * r(4), (oh - h) * r(5), w, h); if (r(6) < .4) pull(0, Y, ow, gy * 1.5); continue; }   // the next picture shoulders in
    if (P.chain && b < 2) { const k = P.chain; k.w *= 1.38; k.h *= 1.38; k.x += gx * .9 * k.d; k.y -= gy * .6; mini(k.s, k.x, k.y, k.w, k.h, k.r); if (++k.n > 2) P.chain = null; continue; }
    const u = r(4);
    if (b === 2) {                                                                  // hats: small, quick, thin
      if (u < .26) drag((r(5) * 45 | 0) * gy / 3, gy * (.25 + r(6) * .5), (r(7) - .5) * ow * .7); else if (u < .44) { c.fillStyle = INKS[r(5) * 5 | 0]; c.fillRect(X, Y, gx * (1 + r(6) * 7), gy * (.12 + r(7) * .3)); } else if (u < .6) frame(X, Y + gy, gx * (1.5 + r(5) * 4), gy * (1 + r(6) * 3), r); else if (u < .8) eat(X, Y, gx * (2 + (r(5) * 3 | 0)), gy * (1 + (r(6) * 3 | 0)), INKS[r(7) * 4 | 0], .35 + r(8) * .3, r(9) < .6); else mini(s, X, Y, gx * (1.5 + r(5) * 2), gy * (1 + r(6) * 2), r);
    } else if (u < .42) { const tall = r(5) < .55, w = gx * (tall ? 2.6 + r(6) * 2.6 : 4 + r(6) * 4), h = gy * (tall ? 4 + r(7) * 4 : 1.6 + r(7) * 2.4), x = Math.min(X, ow - w * .7); mini(s, x, Y - gy, w, h, r); if (r(8) < .55) P.chain = { s, x, y: Y - gy, w, h, r, n: 0, d: x > ow / 2 ? -1 : .4 }; }
    else if (u < .66) { const w = gx * (4 + (r(5) * 7 | 0)), h = gy * (3 + (r(6) * 5 | 0)); eat(Math.min(X, ow - w * .6), Y - gy, w, h, INKS[r(7) * 4 | 0], r(8) < .6 ? .5 + r(9) * .2 : .3, r(8) < .6); }
    else if (u < .78) sheet(Math.min(X, ow - gx * 4), Y, gx * (2.5 + r(5) * 2.5), gy * (2 + r(6) * 4), r);
    else if (u < .9) for (let i = 0; i < 4; i++) drag((r(30 + i) * 14 | 0) * gy, gy * (.3 + r(40 + i) * 1.4), (r(50 + i) - .5) * ow * .8);
    else { pull(X, Y, ow - X, gy * (1 + (r(5) * 4 | 0))); if (r(6) < .5) real(0, Y - gy * 3, ow, gy * 2); }
  }
  return { o: P.o, n, p: (t - t0) / len, t0, len };
}
function picture(c, w, h, S, t) {
  c.fillStyle = INK; c.fillRect(0, 0, w, h); const K = kit(S); if (!K) return;
  const d = Math.min(1.5, devicePixelRatio || 1), drums = Deck.vis.drums > .3, P = plate(c.canvas, S, K, t, Math.round(w * d), Math.round(h * d), drums), bt = barLen(S) / 4, k = Math.floor((t - S.bar0) / bt), kr = j => hash(k * 131 + j * 17 + S.k.length);
  c.drawImage(P.o, 0, 0, w, h);
  const last = b => { let q = null; for (const x of S.hits) { if (x[0] > t) break; if (x[1] === b) q = x; } return q; }, lo = drums && last(0), sn = drums && last(1), kick = lo ? Math.exp(-(t - lo[0]) * 14) : 0, snap = sn && t - sn[0] < .11;
  // The figure holds its place while everything behind it changes. It flips between flat and full with the beat.
  if (P.p > .13 && P.p < .87) {
    const F = figure(K, S, ((P.n % 2) + 2) % 2), side = hash(P.n * 77 + 5) < .5, wide = F.top > .45, z = wide ? w * .92 : Math.min(h * .66, w * .95), x = wide ? w * .04 : side ? -z * .08 : w - z * .92, y = wide ? h * .5 - z * .5 : h - z + 1, fl = j => hash((k >> 1) * 131 + j * 17 + S.k.length), look = F.looks[fl(1) < .55 ? 0 : 1 + (fl(2) * 3 | 0)], inn = Math.min(1, (P.p - .13) / .02), R = 26;
    for (let i = 0; i < R; i++) { if (hash(i + P.n * 41) > inn) continue; const off = snap && hash(i * 13 + k) < .3 ? (hash(i * 7 + k * 3) - .5) * w * .3 : 0; c.drawImage(look, 0, i * F.n / R, F.n, F.n / R, x + off + kick * 3, y + i * z / R, z, z / R + .6); }
  }
  // The voice types the title, then it tears.
  if (Deck.vis.vocals > .3) {
    let a = -1, z = -1; for (const [q, l] of S.notes.vocals) { if (q > t) break; if (q - z > .55) a = q; z = Math.max(z, q + l); }
    if (a >= 0 && t < Math.min(z + .5, a + 2.8)) {
      const L = S.word.split('|'), sd = Math.round(a * 100), u0 = hash(sd), y = h * (.2 + hash(sd + 1) * .42); let x = 0, f = w * .15, ch = (t - a) / .045 | 0; c.textBaseline = 'alphabetic'; const type = q => { c.font = `800 ${q}px Archivo`; c.letterSpacing = -q * .05 + 'px'; };
      type(f); f *= Math.min(1, w * .72 / Math.max(...L.map(l => c.measureText(l).width))); type(f); x = w * .05 + u0 * Math.max(0, w * .88 - f * .3 - Math.max(...L.map(l => c.measureText(l).width))); c.fillStyle = '#fff'; const torn = t - a > L.join('').length * .045 + .7;
      L.forEach((l, i) => { const s = l.slice(0, Math.max(0, ch)); ch -= l.length; if (!s) return; const bx = x + (i ? f * .22 : 0), by = y + i * f * .95; if (!torn) return c.fillText(s, bx, by); for (let j = 0; j < 7; j++) { c.save(); c.beginPath(); c.rect(0, by - f * .8 + j * f * .16, w, f * .165); c.clip(); c.fillText(s, bx + (hash(sd + j * 5 + i * 31 + (k >> 1) * 3) < .35 ? (hash(sd + j + k) - .5) * f * 1.6 : 0), by); c.restore(); } });
      c.letterSpacing = '0px';
    }
  }
  c.fillStyle = INK; c.fillRect(0, 5, w * .42, 3); c.fillRect(w * .45, 5, w * .05, 3); c.fillStyle = '#fff'; c.fillRect(0, 5, w * .42 * Math.max(0, Math.min(1, P.p)), 3);
}

/* ---------- chrome: the bass inflates it, the drums throw spikes, the voice turns it, and the chord is written in its shadow ---------- */
const steady = S => S.steady ||= S.chords.reduce((o, q) => { const p = o.at(-1); if (p && (q[1] - q[0] < .7 || q[3] === p[3])) p[1] = q[1]; else o.push([...q]); return o; }, []);
function orb(cv) {
  const g = cv.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true }); if (!g) return null;
  const V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}', F = `precision highp float;uniform vec2 R;uniform sampler2D N;uniform float T,B,D,O,X,Y,W;uniform vec3 A,C;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,s,0.,1.,0.,-s,0.,c);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,-s,0.,s,c);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ball(vec3 p,float a,float b,float r){vec3 d=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));return length(p-d*(.5+.12*B))-r;}
float spike(vec3 p,vec3 d,float L){float q=clamp(dot(p,d),0.,L);return length(p-d*q)-.21*pow(1.-q/L,1.25)-.004;}
float map(vec3 p){float d=length(p)-(.3+.16*B);
 d=sm(d,ball(p,T*.5,.5+.3*sin(T*.7),.2+.1*B),.22);d=sm(d,ball(p,T*.5+2.1,-.4,.24+.08*O),.22);d=sm(d,ball(p,T*.5+4.2,.2+.4*cos(T*.5),.19+.1*B),.22);d=sm(d,ball(p,T*-.3+1.,-1.1,.16+.1*O),.2);
 float L=.72+.62*D;d=sm(d,spike(p,normalize(vec3(1.,.5,.2)),L),.1);d=sm(d,spike(p,normalize(vec3(-.8,.7,.3)),L*.9),.1);d=sm(d,spike(p,normalize(vec3(.3,-1.,.4)),L),.1);d=sm(d,spike(p,normalize(vec3(-.9,-.5,-.4)),L),.1);d=sm(d,spike(p,normalize(vec3(.2,.9,-.8)),L*.95),.1);d=sm(d,spike(p,normalize(vec3(.7,-.4,-.9)),L*.9),.1);return d;}
vec3 env(vec3 d){float s=smoothstep(-.1,.12,sin(d.y*5.+d.x*2.2+1.));float k=smoothstep(.55,.95,d.y);vec3 c=mix(vec3(.03,.03,.05),vec3(.93),s*.75+k*.6);c=mix(c,C,smoothstep(.45,.9,-d.y)*.75);c=mix(c,A,smoothstep(.72,.98,d.x)*.85);return min(c,1.);}
float word(vec2 q){return q.x<0.||q.x>1.||q.y<0.||q.y>1.?0.:texture2D(N,q).r;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec3 o=vec3(0.,0.,3.4),d=normalize(vec3(u-vec2(0.,.06),-3.05));mat3 m=ry(X)*rx(Y);o=m*o;d=m*d;float t=1.8,h;bool hit=false;
 if(length(u)<1.5)for(int i=0;i<56;i++){h=map(o+d*t);if(h<.003){hit=true;break;}t+=h*.85;if(t>5.4)break;}
 float sh=1.-.13*exp(-dot((u-vec2(.05,-.86))*vec2(1.9,13.),(u-vec2(.05,-.86))*vec2(1.9,13.)));vec3 c=vec3(sh);c=mix(c,vec3(.5),W*word((u-vec2(.05,-.862))/vec2(.42,.105)+.5));
 if(hit){vec3 p=o+d*t;vec2 e=vec2(.004,0.);vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));vec3 r=reflect(d,n);r=r*m;float f=pow(1.-max(0.,-dot(d,n)),4.);c=mix(env(r),vec3(.97),f*.6);}
 gl_FragColor=vec4(c,1.);}`;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(o)); return o; }, P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, V)); g.attachShader(P, sh(g.FRAGMENT_SHADER, F)); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) return null; g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(P, 'p'), 2, g.FLOAT, false, 0, 0);
  const tx = document.createElement('canvas'); tx.width = 512; tx.height = 128; const tc = tx.getContext('2d', { willReadFrequently: true }); g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); let was;
  const write = s => { if (s === was) return; was = s; tc.fillStyle = '#000'; tc.fillRect(0, 0, 512, 128); tc.fillStyle = '#fff'; tc.font = '400 92px Martian, monospace'; tc.textAlign = 'center'; tc.textBaseline = 'middle'; tc.fillText(s, 256, 68, 500); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, tx); };
  document.fonts.load('400 92px Martian').then(() => { was = 0; cv.redraw?.(); });
  // Each chord turns it a little, by how far the root moved round the circle of fifths.
  const lean = (S, t) => { let v = 0; const L = steady(S); for (const q of L) { if (q[0] > t) break; let f = ((q[2] - L[0][2]) * 7 % 12 + 12) % 12; if (f > 6) f -= 12; v += (f * .2 - v) * (1 - Math.exp(-(Math.min(t, q[1]) - q[0]) / .5)); } return v; };
  const U = n => g.getUniformLocation(P, n), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), aim = { x: .4, y: .15 }; let drag = null;
  cv.onpointerdown = e => { drag = [e.clientX, e.clientY, aim.x, aim.y]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { const b = cv.getBoundingClientRect(); cv.classList.toggle('on', Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height * .47) < Math.min(b.width, b.height) * .36); if (drag) { aim.x = drag[2] - (e.clientX - drag[0]) * .012; aim.y = Math.max(-1.2, Math.min(1.2, drag[3] - (e.clientY - drag[1]) * .012)); if (Deck.paused) cv.redraw?.(); } }; cv.onpointerup = cv.onpointercancel = () => drag = null;
  const turn = (S, t) => {
    const d = cv.clientWidth < 300 ? Math.max(2, Math.min(3, (devicePixelRatio || 1) * 1.5)) : 1.5, w = cv.clientWidth * d | 0, h = cv.clientHeight * d | 0; if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } g.viewport(0, 0, w, h);
    let k = 0; for (const [q, b, v] of S.hits) if (q <= t && t - q < .6 && b < 2) k = Math.max(k, v * Math.exp(-(t - q) * 6.5));
    const L = steady(S), q = L.find(q => t < q[1]) || L.at(-1); write(q[3]); g.uniform1f(U('W'), cv.clientWidth < 130 ? 0 : Math.max(0, Math.min(1, (t - q[0]) / .3 + (q === L[0] ? 1 : 0), (q[1] - t) / .2 + (q === L.at(-1) ? 1 : 0))));
    g.uniform2f(U('R'), w, h); g.uniform1f(U('T'), t * .9 + 2); g.uniform1f(U('B'), Deck.env('bass', t)); g.uniform1f(U('D'), k * Deck.vis.drums); g.uniform1f(U('O'), Deck.env('other', t)); g.uniform1f(U('X'), aim.x + t * .22 + Deck.env('vocals', t) * .25 + lean(S, t)); g.uniform1f(U('Y'), aim.y); g.uniform3fv(U('A'), rgb(S.a)); g.uniform3fv(U('C'), rgb(S.b)); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  turn.free = () => g.getExtension('WEBGL_lose_context')?.loseContext(); return turn;
}

/* ---------- the board ---------- */
function music(root) {
  const cv = $$('canvas[data-m]', root), O = $('.orb canvas', root), turn = orb(O), go = $('.go', root); if (!turn) O.parentElement.classList.add('none');
  // While another song is being looked at, this one holds still.
  const draw = () => { if (peeking) return; const S = SONGS[song], t = Deck.shown; for (const x of cv) if (x.clientWidth > 4 && x.clientHeight > 4) { const [c, w, h] = ctx2(x); gear[x.dataset.m](c, w, h, S, t); } turn?.(S, t); const m = x => `${x / 60 | 0}:${String(x % 60 | 0).padStart(2, '0')}`; $('.time', root).textContent = `${m(t)} / ${m(Math.round(S.dur))}`; $('.line i', root).style.width = t / S.dur * 100 + '%'; };
  O.redraw = draw;
  const name = () => { const S = SONGS[song]; root.style.setProperty('--a', S.a); root.style.setProperty('--b', S.b); $('h1', root).textContent = S.title; $('.by', root).textContent = S.by; $$('.decks button', root).forEach((b, k) => b.setAttribute('aria-pressed', k === song)); draw(); };
  let raf = 0; const loop = () => { raf = 0; if (peeking) return; let move = !Deck.paused; for (const s of STEMS) { const d = (Deck.on(s) ? 1 : 0) - Deck.vis[s]; if (Math.abs(d) > .01) { Deck.vis[s] += d * .25; move = true; } else Deck.vis[s] = Deck.on(s) ? 1 : 0; } draw(); raf = move ? requestAnimationFrame(loop) : 0; }, kick = () => { raf ||= requestAnimationFrame(loop); };
  const state = () => { if (peeking) return; go.textContent = Deck.paused ? 'Play' : 'Pause'; kick(); };
  // The marks: pick one and only that part of the song is left. Pick it again and the rest comes back.
  const marks = $$('.marks button', root), only = s => { Deck.solo = Deck.solo === s ? null : s; Deck.mute = {}; Deck.levels(); }, lv = () => { marks.forEach((b, i) => { b.classList.toggle('off', !Deck.on(STEMS[i])); b.setAttribute('aria-pressed', Deck.solo === STEMS[i]); }); kick(); };
  marks.forEach((b, i) => b.onclick = () => only(STEMS[i]));
  for (const e of ['play', 'pause', 'seeked']) on(Deck, e, state); on(Deck, 'busy', () => { if (Deck.paused) go.textContent = 'Loading'; }); on(Deck, 'levels', lv); on(window, 'song', () => { if (!peeking) { name(); state(); } }); on(window, 'resize', draw); $$('[data-deck]', root).forEach(b => b.onclick = () => { const k = +b.dataset.deck; if (k !== song) pick(k); });
  go.onclick = toggleTape;
  const scrub = (el, f) => { let x0, t0; el.onpointerdown = e => { el.setPointerCapture(e.pointerId); x0 = e.clientX; t0 = Deck.shown; f(e, x0, t0, true); }; el.onpointermove = e => { if (e.buttons) f(e, x0, t0, false); }; };
  for (const q of ['.roll canvas', '.stems canvas']) scrub($(q, root), (e, x, t, first) => { const w = $('.roll canvas', root).clientWidth, sp = barLen(SONGS[song]) * 4; if (!first) Deck.currentTime = t - (e.clientX - x) / w * sp; });
  for (const q of ['.line', '.dots canvas']) scrub($(q, root), e => { const b = e.currentTarget.getBoundingClientRect(); Deck.currentTime = (e.clientX - b.left) / b.width * Deck.dur; });
  on(window, 'keydown', e => { if (/INPUT|BUTTON|A/.test(e.target.tagName) && e.key === ' ') return; if (e.key === ' ') { e.preventDefault(); toggleTape(); } if (e.key === 'ArrowRight') Deck.currentTime = Deck.shown + 2; if (e.key === 'ArrowLeft') Deck.currentTime = Deck.shown - 2; if ('1234'.includes(e.key)) only(STEMS[e.key - 1]); });
  const ro = new ResizeObserver(draw); cv.forEach(x => ro.observe(x)); gone.push(() => { cancelAnimationFrame(raf); ro.disconnect(); turn?.free(); });
  document.fonts.load('400 11px Martian').then(draw); lv(); state(); name();
}
/* The phone design: a feed for Home, with Writing, Videos and Music along the bottom.
   Runs on the same content, drawings and player as the desktop site. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const bundled = !!window.ASSETS, base = bundled ? '' : document.body.dataset.base, asset = f => bundled ? ASSETS[f] : base + f, still = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = { matches: true };
const play = v => { if (!still) v.play().catch(() => {}); };
let gone = []; const on = (t, e, f, o) => { t.addEventListener(e, f, o); gone.push(() => t.removeEventListener(e, f, o)); };
const scoped = fn => { const keep = gone; gone = []; fn(); const mine = gone; gone = keep; return () => mine.forEach(f => f()); };
const hydrate = root => { if (bundled) for (const a of ['src', 'poster', 'data-src', 'data-flip']) $$(`[data-a-${a}]`, root).forEach(e => e.setAttribute(a, ASSETS[e.getAttribute('data-a-' + a)])); };
// The desktop page is the content. In a draft it is a template; on the site it is the page itself, lifted out before this one is built.
const src = bundled ? $('template[data-page=""]').content : (f => { f.append(...$('#app').childNodes); return f; })(document.createDocumentFragment()), el = (cls, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const RED = '#f5310b', INK = '#0c0c0c', app = document.body;
const ctx2 = cv => { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== (w * d | 0)) cv.width = w * d; if (cv.height !== (h * d | 0)) cv.height = h * d; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); return [c, w, h]; };

/* ---------- one player for everything ---------- */
let song = 0, peeking = null, pane = null;
const toggleTape = () => Deck.paused ? Deck.play() : Deck.pause();
const news = () => dispatchEvent(new Event('song'));
const pick = k => { if (k === song) return toggleTape(); Deck.pause(); Deck.whole(); song = k; Deck.at = 0; Deck.touched = true; news(); Deck.play(); };
Deck.addEventListener('ended', () => pick((song + 1) % SONGS.length));
Deck.addEventListener('play', () => hush());
// Any song can be drawn at any time: the drawings read `song`, so it is swapped for the length of one frame.
const as = (k, t, f) => { const s = song, g = Deck.ghost, own = k === s && Deck.touched; if (!own) { song = k; Deck.ghost = 1; } try { f(own ? Deck.currentTime : t ?? SONGS[k].cue); } finally { song = s; Deck.ghost = g; } };

/* ---------- content, read off the desktop page so nothing is written twice ---------- */
const posts = $$('template[data-post]', src).map(t => { const r = $(`.rail [data-lead="${t.dataset.post}"]`, src), P = $$('.prose > p', t.content).map(p => p.textContent.trim()).filter(s => s.length > 1); return { kind: 'post', id: t.dataset.post, t, title: t.dataset.title, by: $('.credit', t.content)?.textContent.match(/By ([^.]+)\./)?.[1] || $('.credit', t.content)?.textContent || '', pics: r.dataset.pics.split(','), open: P.join(' ').slice(0, 620), paras: P }; });
const films = $$('.stage .tweet', src).map(t => { const id = t.id.slice(3), r = $(`[data-tweet="${id}"]`, src); return { kind: 'film', id, title: ($('.t', r) || r).textContent, views: $('.n', r).textContent, url: t.href, text: $('.t', t).textContent, date: $('.d', t).textContent.split('·')[0].trim(), len: $('.v span', t).textContent }; });
const songs = SONGS.map((s, k) => ({ kind: 'song', id: s.k, k, title: s.title, by: s.by }));
const arts = $$('template[data-art]', src).map(t => ({ kind: 'art', id: t.dataset.art, t, title: t.dataset.title, by: $('header p', t.content).firstChild.textContent }));
const tile = n => { const w = WALL.find(w => (w.img || w.vid) === n), i = WALL.indexOf(w); return { w, i, r: w.r[0] / w.r[1], html: w.flip ? `<canvas data-flip="media/wall/${w.flip}.webp"></canvas>` : w.vid ? `<video poster="${asset(`media/wall/${n}.jpg`)}" data-v="media/wall/${n}.mp4" muted loop playsinline preload="none"></video>` : `<img src="${asset(`media/wall/${n}.webp`)}" alt="${w.title}">` }; };
const group = name => { const g = $$('.wall .tile.k:not(.viz)', src).find(g => $('.kt', g)?.textContent === name).cloneNode(true); g.removeAttribute('style'); g.className = 'grp'; hydrate(g); $$('[loading]', g).forEach(i => i.removeAttribute('loading')); return g; };
const TILES = { 'spider-verse': ['mielgo', 'sv-3', 'sv-1', 'sv-2'], rise: ['rise', 'rise-2', 'rise-3'], 'one-more': ['onemore'], 'last-shot': ['ls-2', 'ls-1', 'ls-3'], ego: ['ego-3', 'ego-1'], 'pick-your-poison': ['pyp-2'], 'rat-chase': ['l-rat'], 'boarding-dialogue': ['l-dialogue'], figures: ['l-runner'], expressions: ['l-faker'], 'sheridan-portfolio': ['l-forest'], '3d': ['l-vi'], 'series-d': ['x-earth', 'x-garbage'], snapshot: ['x-sphere'] };
const get = (L, id) => L.find(x => x.id === id);
const I = {
  Home: '<path d="M3.500 3.500h8v11h-8zM14.500 3.500h6v6h-6zM14.500 12.500h6v8h-6zM3.500 17.500h8v3h-8z"/>',
  Writing: '<path d="M3.500 5h17M3.500 9.700h17M3.500 14.300h17M3.500 19h9"/>',
  Videos: '<path d="M3.500 4.500h17v15h-17z"/><path class="f" d="M10 8.700l5.500 3.300-5.500 3.300z"/>',
  Music: '<path d="M4 10v4M8 6v12M12 3.500v17M16 8v8M20 10.500v3"/>',
};
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, BACK = '<svg viewBox="0 0 13 7" aria-hidden="true"><path d="M4 .5l-3 3 3 3M1 3.500h12" fill="none" stroke="currentColor"/></svg><b>Back</b>';
const SND = svg('<path class="s" d="M3 9v6h4l5 4.500v-15L7 9z"/><path class="w" d="M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12"/><path class="o" d="M16 9.500l5 5M21 9.500l-5 5"/>');
const PP = '<svg viewBox="0 0 8 8" aria-hidden="true"><path class="a" d="M1 0l6.500 4L1 8z"/><path class="b" d="M1 0h2v8H1zM5 0h2v8H5z"/></svg>';

/* ---------- video: plays silently while it is on screen; one tap on the speaker gives it sound, and the next ones keep it ---------- */
let loud = false; const hush = () => { loud = false; $$('.vid video').forEach(v => v.muted = true); $$('.vid').forEach(b => b.classList.add('quiet')); };
const vid = f => `<div class="vid quiet"><video poster="${asset(`media/launch/${f.id}.jpg`)}" data-v="media/launch/${f.id}.mp4" muted loop playsinline preload="none"></video><button class="snd" aria-label="Sound">${SND}</button></div>`;
const start = v => { if (!v.src) v.src = asset(v.dataset.v); const b = v.closest('.vid'); v.muted = !(b && loud); b?.classList.toggle('quiet', v.muted); v.play().catch(() => { v.muted = true; b?.classList.add('quiet'); play(v); }); };
document.addEventListener('click', e => { const b = e.target.closest('.snd'); if (!b) return; e.stopPropagation(); const v = $('video', b.parentElement); if (!v.muted) return hush(); $$('.vid video').forEach(o => { if (o !== v) o.muted = true; }); Deck.pause(); loud = true; v.muted = false; b.parentElement.classList.remove('quiet'); start(v); }, true);

/* ---------- the small visualizer, for any song. Only draws, and only holds a 3D canvas, while it is on screen ---------- */
const VZ = ['pic', 'stems', 'orb', 'vector', 'spectrum', 'roll'];
function viz(k, cls = '') {
  const S = SONGS[k], e = el('vz ' + cls, `<button class="kt" aria-label="Play ${S.title}">${PP}<span>${S.title}</span> <i>${S.by}</i></button>${VZ.map(v => `<div class="z-${v}">${v === 'stems' ? `<div class="sy">${$$('.wall .mutes svg', src).map(s => s.outerHTML).join('')}</div>` : ''}<canvas data-v="${v}"></canvas></div>`).join('')}`);
  let seen = false, raf = 0, turn = null, t0 = 0; e.ghost = false;
  const draw = () => as(k, e.ghost ? (S.cue + (performance.now() - t0) / 1e3) % S.dur : null, t => { for (const c of $$('canvas', e)) { if (c.clientWidth < 5) continue; if (c.dataset.v === 'orb') { turn?.(S, t); continue; } const [x, w, h] = ctx2(c); gear[c.dataset.v](x, w, h, S, t); } });
  const live = () => seen && (k === song && !Deck.paused || e.ghost && !still), loop = () => { raf = 0; if (!e.isConnected) return; draw(); if (live()) raf = requestAnimationFrame(loop); }, kick = () => { if (seen) raf ||= requestAnimationFrame(loop); };
  const state = () => { e.classList.toggle('playing', k === song && !Deck.paused); kick(); };
  e.run = v => { e.ghost = v; t0 = performance.now(); kick(); };
  for (const q of ['play', 'pause', 'seeked']) Deck.addEventListener(q, state); addEventListener('song', kick);
  new IntersectionObserver(q => { seen = q[0].isIntersecting; if (seen && !turn) { const o = $('[data-v=orb]', e), n = document.createElement('canvas'); n.dataset.v = 'orb'; o.replaceWith(n); turn = orb(n); n.onpointerdown = n.onpointermove = null; n.redraw = kick; } else if (!seen && turn) { turn.free(); turn = null; } kick(); }, { rootMargin: '60px' }).observe(e);
  $('.kt', e).onclick = q => { q.stopPropagation(); pick(k); }; document.fonts.load('400 11px Martian').then(kick); state(); return e;
}

/* ---------- a phone ---------- */
function Phone(root, solo, first = 'Home') {
  root.className = 'ph';
  root.innerHTML = `<div class="views"><div class="view home"></div><div class="view writing"></div><div class="view videos"></div><div class="view music-v"></div></div><button class="mp" hidden><img alt=""><span></span><i class="pp" role="button" aria-label="Play or pause">${PP}</i><i class="xx" role="button" aria-label="Stop and close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></i><u></u></button><nav class="tabs">${Object.keys(I).map(n => `<button data-t="${n}">${svg(I[n])}<span>${n}</span></button>`).join('')}</nav>`;
  const views = $('.views', root), V = { Home: $('.home', root), Writing: $('.writing', root), Videos: $('.videos', root), Music: $('.music-v', root) }, mini = $('.mp', root); let tab = 'Home', sheets = [], stopMusic = null, before = 'Home';
  // Videos: whichever is mostly on screen plays. A tab or page that is covered still counts as on screen to the browser, so only the one in front may play.
  const settle = () => { const front = document.hidden ? null : tab !== 'Music' && sheets.at(-1) || V[tab]; $$('video', root).forEach(v => { if (!front?.contains(v)) return v.pause(); if (!v.paused || v.closest('.film')) return; if (v.dataset.v) v._in && start(v); else play(v); }); $$('video[data-v]', root).forEach(v => { if (!v._in) v.pause(); }); $$('.film.on', root).forEach(f => { if ($('video', f)?.paused) f.classList.remove('on'); }); };
  document.addEventListener('visibilitychange', settle);
  const io = new IntersectionObserver(es => { es.forEach(e => e.target._in = e.isIntersecting && e.intersectionRatio > .55); settle(); }, { threshold: [0, .56] }), watch = r => { $$('video[data-v]', r).forEach(v => io.observe(v)); flips(r); $$('canvas[data-glyph]', r).forEach(c => glyph(c, c.dataset.src)); };
  const lit = n => { $$('.tabs button', root).forEach(b => b.setAttribute('aria-current', b.dataset.t === n)); };
  const bar = () => { const S = SONGS[song], up = Deck.touched && tab !== 'Music'; mini.hidden = !up; root.classList.toggle('has-mini', up); if (!up) return; $('img', mini).src = asset(`media/music/${S.k}-cover.webp`); $('span', mini).innerHTML = `${S.title} <i>${S.by}</i>`; mini.style.setProperty('--a', S.a); mini.classList.toggle('playing', !Deck.paused); tick(); };
  let raf = 0; const tick = () => { raf = 0; $('u', mini).style.width = Deck.currentTime / SONGS[song].dur * 100 + '%'; if (!Deck.paused && !mini.hidden) raf ||= requestAnimationFrame(tick); };
  for (const e of ['play', 'pause', 'seeked']) Deck.addEventListener(e, bar); addEventListener('song', bar);
  $('.pp', mini).onclick = e => { e.stopPropagation(); toggleTape(); }; mini.onclick = () => go('Music');
  const drop = () => { const end = () => { Deck.pause(); Deck.whole(); Deck.at = 0; Deck.touched = false; bar(); news(); }; if (still) return end(); const m = mini.style.transform || 'none'; mini.style.transform = ''; mini.animate([{ transform: m, opacity: 1 }, { transform: 'translateY(100%)', opacity: 0 }], { duration: 170, easing: 'ease-in' }).onfinish = end; };
  $('.xx', mini).onclick = e => { e.stopPropagation(); drop(); };
  { let y = null, d = 0; mini.addEventListener('touchstart', e => { y = e.touches[0].clientY; d = 0; }, { passive: true }); mini.addEventListener('touchmove', e => { d = Math.max(0, e.touches[0].clientY - y); if (d > 6) mini.style.transform = `translateY(${d}px)`; }, { passive: true }); mini.addEventListener('touchend', e => { if (d > 22) { e.preventDefault(); drop(); } else mini.style.transform = ''; }); }

  /* the pages that open over a tab */
  const away = (all, quick) => { const L = all ? sheets.splice(0) : sheets.splice(-1); settle(); L.forEach(s => { const end = () => s.remove(); $$('video', s).forEach(v => v.pause()); if (still || quick) return end(); s.inert = true; const a = s.from?.isConnected ? s.from.getBoundingClientRect() : null, q = s.getBoundingClientRect(), k = q.width / s.offsetWidth; a && a.height && a.bottom > q.top && a.top < q.bottom ? s.animate([{ clipPath: 'inset(0)', opacity: 1 }, { opacity: 1, offset: .7 }, { clipPath: inset(a, q, k), opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }).onfinish = end : s.animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 220, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }).onfinish = end; }); };
  const inset = (a, q, k) => `inset(${[a.top - q.top, q.right - a.right, q.bottom - a.bottom, a.left - q.left].map(v => Math.max(0, v) / k + 'px').join(' ')})`;
  // On the site every post, project and song has an address, the same one as on desktop.
  const here = () => location.pathname + location.search, note = (s, h, swap) => { if (solo) try { history[swap ? 'replaceState' : 'pushState'](s, '', bundled ? undefined : here() + (h ? '#' + h : '')); } catch {} };
  const back = () => solo && history.state?.sheet ? history.back() : away();
  function sheet(html, from, h, swap) {
    const s = el('sheet-m', `<div class="sc"><div class="bk-row"><button class="bk-b">${BACK}</button></div>${html}</div>`); s.from = from; views.append(s); sheets.push(s); settle(); $('.bk-b', s).onclick = back;
    note({ sheet: sheets.length }, h, swap);
    if (!still) { const a = from?.getBoundingClientRect(), q = s.getBoundingClientRect(), k = q.width / s.offsetWidth; a?.height ? s.animate([{ clipPath: inset(a, q, k) }, { clipPath: 'inset(0)' }], { duration: 300, easing: 'cubic-bezier(.25,.7,.25,1)' }) : s.animate([{ opacity: 0 }, { opacity: 1 }], 160); }
    // Swipe right from anywhere to go back.
    let x = null, y, dx = 0; s.addEventListener('touchstart', e => { x = e.target.closest('.orb,pre') ? null : e.touches[0].clientX; y = e.touches[0].clientY; dx = 0; }, { passive: true });
    s.addEventListener('touchmove', e => { if (x === null) return; const X = e.touches[0].clientX - x, Y = Math.abs(e.touches[0].clientY - y); if (!dx && Y > 10) { x = null; return; } if (dx || X > 14 && X > Y * 1.6) { dx = Math.max(1, X); s.style.transform = `translateX(${dx}px)`; } }, { passive: true });
    s.addEventListener('touchend', () => { if (dx > 90) { s.from = null; const m = s.style.transform; s.style.transform = ''; s.animate([{ transform: m }, { transform: m }], 1); back(); } else if (dx) { s.style.transform = ''; s.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], 160); } dx = 0; });
    return s;
  }
  const next = (L, x) => L[(L.indexOf(x) + 1) % L.length];
  const open = (x, from, swap) => {
    if (x.kind === 'song') { if (x.k !== song || Deck.paused) pick(x.k); return go('Music'); }
    if (x.kind === 'post') { const n = next(posts, x), s = sheet(`<div class="cover"><img src="${asset(x.pics[0])}" alt=""></div><div class="body"></div><button class="nx"><i>Next</i>${n.title}</button>`, from, 'read/' + x.id, swap); $('.body', s).append(x.t.content.cloneNode(true)); hydrate(s); $$('video', s).forEach(v => { v.preload = 'metadata'; v.muted = true; play(v); }); $('.nx', s).onclick = () => { away(false, true); open(n, null, true); }; return; }
    if (x.kind === 'film') { const n = next(films, x), s = sheet(`${vid(x)}<div class="body"><h1>${x.title}</h1><p class="credit">${x.date}, ${x.views}</p>${STORY[x.id] ? `<div class="prose"><p>${STORY[x.id]}</p></div>` : ''}<h2 class="as">The post</h2><div class="prose say-t"></div><p class="prose"><a href="${x.url}" target="_blank" rel="noopener">Open the post on X</a></p></div><button class="nx"><i>Next</i>${n.title}</button>`, from, '', swap); $('.say-t', s).textContent = x.text; watch(s); $('.nx', s).onclick = () => { away(false, true); open(n, null, true); }; return; }
    if (x.kind === 'art') {
      const n = next(arts, x), s = sheet('<div class="body pj"></div><button class="nx"><i>Next</i>' + n.title + '</button>', from, 'art/' + x.id, swap); $('.pj', s).append(x.t.content.cloneNode(true)); hydrate(s); $$('video', s).forEach(v => { v.muted = !v.closest('.film'); if (!v.closest('.film')) play(v); });
      $$('.film', s).forEach(f => { const v = $('video', f); f.onclick = () => { Deck.pause(); if (v) { v.paused ? v.play() : v.pause(); f.classList.toggle('on', !v.paused); return; } if ($('iframe', f)) return; const q = document.createElement('iframe'); q.src = `https://player.vimeo.com/video/${f.dataset.film}?autoplay=1&dnt=1`; q.allow = 'autoplay; fullscreen'; $('figure', f).append(q); f.classList.add('on'); }; });
      $('.nx', s).onclick = () => { away(false, true); open(n, null, true); };
    }
  };
  const read = b => { const t = $(`template[data-read-id="${b.dataset.read}"]`, src), s = sheet('<div class="body rd"></div>', b); $('.rd', s).append(t.content.cloneNode(true)); hydrate(s); const w = b.dataset.t.replace(/\s+/g, ' ').slice(0, 50), li = $$('.rd>ol>li', s)[+b.dataset.at], p = $$('p', li).find(p => p.textContent.replace(/[\s⁠]+/g, m => m.includes('⁠') ? '' : ' ').includes(w)); p?.classList.add('passage'); if (+b.dataset.at) { const c = $('.sc', s), k = c.getBoundingClientRect().height / c.offsetHeight; c.scrollTop = ((p || li).getBoundingClientRect().top - c.getBoundingClientRect().top) / k - c.clientHeight * .26; } };
  // Everything on a page that opens something says what with data-o.
  root.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#read/"],a[href*="#/read/"]'), r = e.target.closest('[data-read]'), g = e.target.closest('[data-go]'), o = e.target.closest('[data-o]'), q = e.target.closest('.grp [data-song]');
    if (a) { e.preventDefault(); return open(get(posts, a.getAttribute('href').split('/').pop()), a.closest('.bk') || null); }
    if (r) return read(r); if (q) return open(songs[+q.dataset.song], q);
    if (g) { const [w, id] = g.dataset.go.split('/'); return open(get(w === 'art' ? arts : posts, id), g); }
    if (o) { const [w, id] = o.dataset.o.split('/'); open(get({ post: posts, film: films, art: arts, song: songs }[w], id), o); }
  });

  /* tabs */
  const top = v => v.scrollTo({ top: 0, behavior: 'smooth' });
  function go(n) {
    if (n === tab) { if (sheets.length) { if (solo && history.state) note(null, '', true); return away(true); } return top(V[n]); }
    if (n !== 'Music' && !(tab === 'Music' && n === before)) away(true, true); show(n);
  }
  // The player opens over whatever you were doing, page and place kept, so Back can return to it.
  const under = () => { if (solo && history.state?.music) return history.back(); leave(); }, leave = () => { if (tab === 'Music') show(before); };
  function show(n) {
    if (n === 'Music' && tab !== n) { before = tab; note({ music: 1 }, 'music/' + SONGS[song].k); } else if (n !== tab && solo && history.state) note(null, '', true);
    if (n !== tab) hush(); tab = n; for (const k in V) V[k].classList.toggle('on', k === n); root.classList.toggle('in-music', n === 'Music'); lit(n);
    if (n === 'Music') { stopMusic ||= scoped(() => { V.Music.replaceChildren($('template[data-player]', src).content.cloneNode(true)); hydrate(V.Music); $('.shrink', V.Music).remove(); { const r = el('bk-row', `<button class="bk-b">${BACK}</button>`); V.Music.prepend(r); $('button', r).onclick = under; } $('header', V.Music).append($('.decks', V.Music)); music($('.music', V.Music)); }); news(); } else if (stopMusic) { stopMusic(); stopMusic = null; V.Music.replaceChildren(); }
    settle(); bar();
  }
  $$('.tabs button', root).forEach(b => b.onclick = () => go(b.dataset.t));
  if (solo) addEventListener('popstate', () => tab === 'Music' ? leave() : sheets.length && away());

  /* Writing and Videos, as pages */
  V.Writing.innerHTML = `<h1 class="ttl">Writing</h1>${posts.map(p => `<button class="wr" data-o="post/${p.id}"><b>${p.title}</b><span>${p.open.slice(0, 150)}</span><img src="${asset(p.pics[0])}" alt=""></button>`).join('')}`;
  V.Videos.innerHTML = `<h1 class="ttl">Launch videos I made for Exa</h1>${films.map(filmCard).join('')}`;
  Feed(V.Home, watch);
  watch(V.Videos); show(first);
  if (solo && !bundled) {   // arriving on a link to something: it opens over the feed, so Back has somewhere to go
    const [w, id] = location.hash.replace(/^#\/?|\/$/g, '').split('/'), x = { read: posts, art: arts }[w]?.find(p => p.id === id); if (w) note(null, '', true);
    if (x) open(x); else if (w === 'music') { const k = SONGS.findIndex(s => s.k === id); if (k > 0) { song = k; news(); } go('Music'); }
  }
}
const filmCard = f => `<article class="fc" data-o="film/${f.id}">${vid(f)}<div class="ln big"><b>${f.title}</b><i>${f.views}</i></div>${STORY[f.id] ? `<p>${STORY[f.id]}</p>` : ''}</article>`;
const bio = () => { const b = $('.rail .bio', src).cloneNode(true); hydrate(b); $$('video', b).forEach(v => { v.muted = true; play(v); }); return b; };
function flips(root) {
  for (const cv of $$('canvas[data-flip]', root)) { const im = new Image(); let i = 0; const f = () => { if (!im.naturalWidth || !cv.clientWidth) return; const [c, w, h] = ctx2(cv), a = im.naturalWidth / 4, b = im.naturalHeight / 3, k = Math.max(w / a, h / b); c.drawImage(im, i % 4 * a, (i / 4 | 0) * b, a, b, (w - a * k) / 2, (h - b * k) / 2, a * k, b * k); }; im.onload = f; im.src = asset(cv.dataset.flip); const t = setInterval(() => { if (!cv.isConnected) return clearInterval(t); if (!still) i = (i + 1) % 12; f(); }, 650); }
}

/* ---------- Home: a feed. One column, each thing in its own shape; related pictures swipe sideways ---------- */
function Feed(v, watch) {
  const post = id => { const p = get(posts, id); return `<article class="fp" data-o="post/${id}"><img src="${asset(p.pics[0])}" alt=""><h2>${p.title}</h2><p>${p.open}</p></article>`; };
  const text = id => { const p = get(posts, id); return `<article class="fp tx" data-o="post/${id}"><h2>${p.title}</h2><p>${p.open}</p></article>`; };
  const art = id => { const a = get(arts, id), T = TILES[id].map(tile), r = Math.min(...T.map(t => t.r)); return `<article class="fa" data-o="art/${id}"><div class="sw" style="--r:${Math.max(1.2, T[0].r)}">${T.map(t => `<div class="s">${t.html}</div>`).join('')}</div><div class="ln"><b>${a.title}</b>${T.length > 1 ? `<span class="tk">${T.map(() => '<s></s>').join('')}</span>` : ''}</div></article>`; };
  const pair = (...ids) => `<div class="pr">${ids.map(id => { const t = tile(TILES[id][0]); return `<div data-o="art/${id}" style="flex:${t.r}">${t.html}</div>`; }).join('')}</div>`;
  const G = n => `<div data-grp="${n}"></div>`, S = k => `<div class="fs" data-o="song/${SONGS[k].k}" data-viz="${k}"></div>`, film = id => filmCard(get(films, id)), GL = n => `<div class="gl"><canvas data-glyph="${n}"></canvas></div>`;
  v.innerHTML = `<header class="hd"><h1>Liam Hinzman</h1></header>` + [art('spider-verse'), post('how-to-recruit'), film('series-d'), S(0), art('rat-chase'), G('storyboards'), pair('one-more'), text('long-range-career-advice'), art('last-shot'), film('series-c'), G('leaving tech'), pair('boarding-dialogue', 'figures'), post('dramatic-scenes'), S(1), art('rise'), film('series-b'), G('learning to draw'), post('fight-scene'), pair('expressions', 'sheridan-portfolio'), G('making films'), film('flights'), art('ego'), S(2), text('progress-updates'), pair('3d', 'pick-your-poison'), G('quotes that shaped me'), film('decisions'), G('older posts'), S(3), film('snapshot'), G('small things')].join('') + `<footer class="ft"><a href="https://x.com/LiamHinzman" target="_blank" rel="noopener">X</a><a href="https://instagram.com/LiamHinzman" target="_blank" rel="noopener">Instagram</a><a href="https://www.goodreads.com/user/show/65412785-liam-hinzman" target="_blank" rel="noopener">Goodreads</a></footer>`;
  $('.hd', v).append(bio()); $$('[data-grp]', v).forEach(e => e.replaceWith(group(e.dataset.grp))); $$('[data-viz]', v).forEach(e => e.append(viz(+e.dataset.viz)));
  $$('.sw', v).forEach(s => { const T = $$('.tk s', s.parentElement), f = () => { const i = Math.round(s.scrollLeft / s.clientWidth) || 0; T.forEach((t, k) => t.className = k === i ? 'on' : ''); }; s.addEventListener('scroll', f, { passive: true }); f(); });
  watch(v);
}

/* ---------- the page it sits on: the whole screen on a phone; on a computer, a few phones, each on its own tab ---------- */
const host = $('#app'), small = bundled ? matchMedia('(max-width:760px)') : { matches: true };
function lay() { Deck.pause(); Deck.touched = false; document.documentElement.classList.toggle('solo', small.matches); host.replaceChildren(); if (small.matches) { host.append(el('')); return Phone(host.firstChild, true); }
  for (const n of ['Home', 'Videos', 'Music'].slice(0, Math.max(1, Math.min(3, (innerWidth - 40) / 420 | 0)))) { const e = el(''); host.append(e); Phone(e, false, n); } }
small.addEventListener?.('change', lay); lay(); document.documentElement.classList.add('ready');
